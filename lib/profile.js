// ---------------------------------------------------------------------------
// Buyer profile service.
//
// Reusable profile fields: name, image, phone, bio.
// Never editable by the buyer: email, role, account status.
// The API only accepts the allow-listed fields below; anything else in the
// request body (e.g. role: "seller") is deliberately ignored.
// ---------------------------------------------------------------------------
import { PROFILE_LIMITS, USERS_COLLECTION } from "@/lib/buyer-constants"
import { toObjectId } from "@/lib/buyer"
import { getDb } from "@/lib/mongodb"

function serializeProfile(doc) {
  return {
    id: doc?._id ? String(doc._id) : "",
    name: doc?.name ?? "",
    email: doc?.email ?? "",
    image: doc?.image || null,
    phone: doc?.phone ?? "",
    bio: doc?.bio ?? "",
    role: doc?.role === "seller" ? "seller" : "buyer",
    status: "Active",
  }
}

// Read fresh profile fields straight from the user document. Phone and bio
// are not part of the better-auth session payload, so the profile page always
// queries the database for them.
export async function getBuyerProfile(userId) {
  const _id = toObjectId(userId)
  if (!_id) return null

  const db = await getDb()
  const doc = await db.collection(USERS_COLLECTION).findOne(
    { _id },
    {
      projection: {
        name: 1,
        email: 1,
        image: 1,
        phone: 1,
        bio: 1,
        role: 1,
      },
    }
  )

  return doc ? serializeProfile(doc) : null
}

function isValidHttpUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

// Update only the fields the buyer is allowed to change.
export async function updateBuyerProfile(userId, body) {
  const _id = toObjectId(userId)
  if (!_id) {
    return { ok: false, status: 401, error: "You must be signed in." }
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, status: 400, error: "Invalid profile update." }
  }

  const updates = {}

  if (Object.hasOwn(body, "name")) {
    const name = typeof body.name === "string" ? body.name.trim() : ""
    if (name.length < PROFILE_LIMITS.MIN_NAME) {
      return {
        ok: false,
        status: 400,
        error: `Name must be at least ${PROFILE_LIMITS.MIN_NAME} characters.`,
      }
    }
    if (name.length > PROFILE_LIMITS.MAX_NAME) {
      return {
        ok: false,
        status: 400,
        error: `Name must be ${PROFILE_LIMITS.MAX_NAME} characters or fewer.`,
      }
    }
    updates.name = name
  }

  if (Object.hasOwn(body, "phone")) {
    const phone = typeof body.phone === "string" ? body.phone.trim() : ""
    if (phone.length > PROFILE_LIMITS.MAX_PHONE) {
      return {
        ok: false,
        status: 400,
        error: `Phone number must be ${PROFILE_LIMITS.MAX_PHONE} characters or fewer.`,
      }
    }
    if (phone && !/^[0-9+()\-.\s]+$/.test(phone)) {
      return {
        ok: false,
        status: 400,
        error: "Please enter a valid phone number.",
      }
    }
    const digitCount = phone.replace(/\D/g, "").length
    if (phone && (digitCount < 6 || digitCount > 20)) {
      return {
        ok: false,
        status: 400,
        error: "Please enter a valid phone number.",
      }
    }
    updates.phone = phone
  }

  if (Object.hasOwn(body, "bio")) {
    const bio = typeof body.bio === "string" ? body.bio.trim() : ""
    if (bio.length > PROFILE_LIMITS.MAX_BIO) {
      return {
        ok: false,
        status: 400,
        error: `Bio must be ${PROFILE_LIMITS.MAX_BIO} characters or fewer.`,
      }
    }
    updates.bio = bio
  }

  if (Object.hasOwn(body, "image")) {
    const rawImage = body.image
    const image =
      rawImage == null
        ? ""
        : typeof rawImage === "string"
          ? rawImage.trim()
          : null

    if (image === null) {
      return {
        ok: false,
        status: 400,
        error: "Please enter a valid image URL.",
      }
    }
    if (image.length > PROFILE_LIMITS.MAX_IMAGE_URL) {
      return { ok: false, status: 400, error: "Image URL is too long." }
    }
    if (image && !isValidHttpUrl(image)) {
      return {
        ok: false,
        status: 400,
        error: "Please enter a valid http(s) image URL.",
      }
    }
    updates.image = image || null
  }

  if (Object.keys(updates).length === 0) {
    return {
      ok: false,
      status: 400,
      error: "No permitted profile fields were provided.",
    }
  }

  updates.updatedAt = new Date()

  const db = await getDb()
  const collection = db.collection(USERS_COLLECTION)
  const result = await collection.updateOne({ _id }, { $set: updates })

  if (result.matchedCount === 0) {
    return { ok: false, status: 404, error: "Account not found." }
  }

  const updated = await collection.findOne(
    { _id },
    {
      projection: {
        name: 1,
        email: 1,
        image: 1,
        phone: 1,
        bio: 1,
        role: 1,
      },
    }
  )

  return { ok: true, status: 200, profile: serializeProfile(updated) }
}
