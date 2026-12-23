// Server-side better-auth configuration.
// MongoDB stores users, sessions and accounts. The custom `role` field is set
// from the Buyer / Seller tabs on /register ("buyer" or "seller").
import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

const client = new MongoClient(process.env.MONGODB_URL)
const db = client.db("pixelmart")

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "buyer",
        input: true,
        // Normalize anything sent by a client to one of the two known roles.
        transform: {
          input: (value) =>
            String(value ?? "")
              .trim()
              .toLowerCase() === "seller"
              ? "seller"
              : "buyer",
        },
      },
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },
  database: mongodbAdapter(db, {
    client,
  }),
})
