import { v2 as cloudinary } from "cloudinary";

export const cloud = () => {
  cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.API_KEY,
    api_secret: process.env.API_SECRET,
    secure: true,
  });
  return cloudinary;
};

// upload single file
export const uploadFile = async ({ file = {}, path = "general" } = {}) => {
  return await cloud().uploader.upload(file.path, {
    folder: `${process.env.APPLICATION_NAME}/${path}`,
  });
};

// upload more files
export const uploadFiles = async ({ files = [], path = "general" } = {}) => {
  const attachments = [];
  for (const file of files) {
    const { public_id, secure_url } = await uploadFile({ file, path });
    attachments.push({ public_id, secure_url });
  }
  return attachments;
};

// destroy single file or replace
export const destroyFile = async ({ public_id = "" } = {}) => {
  return await cloud().uploader.destroy(public_id);
};

// destroy more files or replace --- in cover-image
export const deleteRecourses = async ({
  public_ids = [],
  options = {
    type: "upload",
    resource_type: "image",
  },
} = {}) => {
  return await cloud().api.delete_resources(public_ids, options);
};

// delete folder user when delete account(hardDelete)
export const deleteFolderByPrefix = async ({ prefix = "" } = {}) => {
  return await cloud().api.delete_resources_by_prefix(
    `${process.env.APPLICATION_NAME}/${prefix}`
  );
};
