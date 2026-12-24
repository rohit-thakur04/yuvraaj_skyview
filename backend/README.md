# SeaSky backend

Express on Render, data in MongoDB, photos in Cloudinary. The website (Vercel) passes every `/api` request on to it, so the admin's sign-in cookie stays on the website's own address.

## On your computer

    npm install
    npm run dev      # http://localhost:4000
    npm test         # runs the whole API against a throw-away database

Settings are in `.env` (see `.env.example`). Without `MONGODB_URI` and `CLOUDINARY_URL`, the database and photos are kept in the `.data` folder.

## Online

1. **MongoDB Atlas.** Create a cluster and a database user. Under Network Access, allow the outbound addresses that Render lists for your service. Copy the connection string and add the database name: `mongodb+srv://user:password@cluster.mongodb.net/seasky`.
2. **Cloudinary.** Copy the API environment variable from the dashboard: `cloudinary://key:secret@cloud-name`.
3. **Render.** Put this project on GitHub, then in Render choose New, Blueprint, and pick it. `render.yaml` sets the service up and asks for:
   - `MONGODB_URI`
   - `CLOUDINARY_URL`
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD` (at least 10 characters). They create the first account and are ignored after that.
4. **Vercel.** Import the same project with `public-site` as the root folder. Set `API_URL` to the Render address and `NEXT_PUBLIC_SITE_URL` to the website's address, then deploy. Render has to be running first, because the build reads the villas from it.

On Render's free plan the service sleeps after 15 quiet minutes and needs about a minute to wake. Visitors still see the villas, because the website keeps a copy, but a letter or the admin can take that long. A paid plan avoids it.

## Everyday things

- **Stages** of an enquiry are in `src/stages.js`. Rename labels freely, but keep the keys.
- **Forgotten password, or another admin:** `npm run set-password -- you@example.com "new password"`, with `MONGODB_URI` in `.env` pointing at the online database.
- The nine sample villas are added on the very first start only. Delete them in the admin and they stay deleted.
