# S3 Image Upload/Delete/Show App

A Next.js 14 application that demonstrates direct S3 image operations without a database.
Users can upload images to an S3 bucket, view them in a gallery, and delete images.

## Why This Project

**Goal**: Build a lightweight image management app that connects directly with AWS S3,
with zero database dependencies. This is useful for:

- Learning AWS SDK v3 integration with Next.js
- Quick prototyping without backend database overhead
- Understanding presigned URL patterns for secure S3 access
- Deploying static-fullstack apps on Vercel/Amplify

**Key Design Decisions**:

- **No DB**: All data (image metadata) lives in S3 object keys only
- **Backend API Routes**: Server-side routes handle S3 operations securely (no secret keys in browser)
- **Presigned URLs**: Secure temporary URLs for upload/download without making bucket public
- **IAM Roles**: AWS credentials managed via Vercel/Amplify environment, not stored in code

## How It Works

### Architecture

```
Client (Browser)
    |
    v
API Routes (Next.js App Router)
    |
    v
AWS S3 Bucket
```

### Data Flow

| Operation | Client → API → S3 | Response |
|-----------|-------------------|----------|
| **Upload** | `GET /api/upload?filename=...` → presigned URL → `PUT` file | `{ key, url }` |
| **Gallery** | `GET /api/images` → list objects + presigned URLs | `[{ key, url }, ...]` |
| **Delete** | `POST /api/delete` with `{ key }` → `deleteObject` | `{ success: true }` |

### Security

- **No AWS secrets** in client-side code
- `NEXT_PUBLIC_AWS_REGION` and `BUCKET_NAME` only are exposed
- All S3 operations go through Next.js API routes
- Presigned URLs expire after 24 hours (upload) / 24h (gallery view)

## Getting Started

### Prerequisites

- AWS account with S3 bucket configured
- Node.js 18+ installed

### Installation

```bash
# Install dependencies
npm install

# Or with pnpm/yarn
pnpm install
# or
yarn install
```

### Environment Variables

Create a `.env.local` file (or set in Vercel/Amplify dashboard):

```env
NEXT_PUBLIC_AWS_REGION=us-east-1
NEXT_PUBLIC_BUCKET_NAME=your-bucket-name
# NO secret keys needed - IAM roles handle authentication
```

**Bucket Setup**:
- Enable CORS if needed for browser access
- Consider static website hosting or CloudFront for public access
- Bucket policy should allow the API route IAM role to read/write

### Running Development Server

```bash
npm run dev
# or
pnpm dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Project Structure

```
src/
├── app/
│   ├── page.tsx           # Home: UploadForm + ImageGallery
│   ├── layout.tsx         # Root layout
│   ├── api/
│   │   ├── upload/route.ts    # Generates presigned PUT URL
│   │   ├── delete/route.ts    # Deletes object from S3
│   │   └── images/route.ts    # Lists images with presigned URLs
│   └── lib/
│       └── s3.ts          # S3Client (region only)
├── components/
│   ├── UploadForm.tsx     # Upload image form
│   └── ImageGallery.tsx   # Display gallery with delete
├── types/
│   └── s3.ts              # ImageObject interface
└── package.json
```

## Components

### UploadForm

User selects an image file → frontend calls `/api/upload` with query params →
server generates presigned PUT URL → client PUTs file directly to S3 →
`onImageUploaded` callback fires with `(key, url)` → gallery updates.

### ImageGallery

- Fetches images from `/api/images`
- Displays each image with presigned URL (expires 24h)
- Each image has "Delete" button → calls `/api/delete` with key
- On successful delete, removes from local gallery state

### API Routes

- `/api/upload` (GET): Generates presigned URL for image upload
  - Query params: `filename`, `contentType`
  - Response: `{ url, key }`
- `/api/delete` (POST): Deletes object from S3
  - Body: `{ key }`
  - Response: `{ success: true }`
- `/api/images` (GET): Lists images in bucket with `Prefix: "images/"`
  - Query param: `bucket` (defaults to `NEXT_PUBLIC_BUCKET_NAME`)
  - Response: `{ images: [{ key, url }, ...] }`

## Deployment

### Vercel

1. Push code to GitHub
2. Import repo to Vercel
3. Add environment variables in Vercel Dashboard:
   - `NEXT_PUBLIC_AWS_REGION`
   - `NEXT_PUBLIC_BUCKET_NAME`
4. Deploy! Vercel automatically uses IAM roles for AWS auth

### AWS Amplify

1. Connect Git repo to Amplify
2. Add environment vars in Amplify Console
3. Build and deploy

### Manual Deployment

```bash
npm run build
# Deploy .next/ directory to your preferred host
```

## Learn More

- [Next.js Documentation](https://nextjs.org/docs) - Full framework docs
- [AWS SDK v3 Docs](https://docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/welcome.html) - S3 client docs
- [Presigned URLs Guide](https://docs.aws.amazon.com/AmazonS3/latest/userguide/presigned-urls-using-sdk html) - S3 presigned URL pattern
- [Vercel Deployment](https://vercel.com/docs) - Deploy Next.js apps

## Project Notes

- Built with **Next.js 14** + **App Router**
- Uses **AWS SDK v3** (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`)
- TypeScript strict mode enabled - `tsc --noEmit` passes with 0 errors
- All API routes are **server-only** (no credentials exposed to browser)
- Designed to work with **IAM roles** (Vercel/Amplify auto-provides creds)