import { ObjectId } from "mongodb";

export const parseObjectId = (id) => {
  if (typeof id !== "string" || !/^[a-fA-F0-9]{24}$/.test(id)) {
    return null;
  }

  return new ObjectId(id);
};

export const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
