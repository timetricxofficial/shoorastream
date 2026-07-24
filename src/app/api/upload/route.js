import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Configure longer timeout / size limit for NextJS routes if needed
export const maxDuration = 60; // 60 seconds

export async function POST(request) {
  try {
    const { file, folder } = await request.json(); // file expected as base64 Data URI
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const uploadResponse = await cloudinary.uploader.upload(file, {
      folder: folder || 'shoorastream_assets',
      resource_type: 'auto', // Auto-detects image or video
    });

    return NextResponse.json({ 
      url: uploadResponse.secure_url,
      publicId: uploadResponse.public_id,
      resourceType: uploadResponse.resource_type,
      format: uploadResponse.format
    });

  } catch (error) {
    console.error('Cloudinary Upload error:', error);
    return NextResponse.json({ error: error.message || 'Upload failed' }, { status: 500 });
  }
}
