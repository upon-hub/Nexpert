import express, { Router, Request, Response } from "express";
import { authenticateToken, AuthRequest } from "../middleware/auth.js";
import { aiRateLimit } from "../middleware/rateLimit.js";
import { callVision, VISION_MODEL } from "../services/ai/providers/index.js";

interface MultipartFile {
  fieldName: string;
  filename?: string;
  contentType?: string;
  data: Buffer;
}

interface ParsedMultipartForm {
  fields: Record<string, string>;
  files: MultipartFile[];
}

const DEFAULT_SYSTEM_PROMPT =
  "You are Nexpert vision analysis, an education counselling assistant. Analyze uploaded images accurately and focus on details that help evaluate student work, forms, reports, or counselling context.";

const DEFAULT_USER_PROMPT =
  "Analyze this image. Summarize the key visible details and provide concise educational counselling insights if relevant.";

const multipartRawParser = express.raw({
  type: (req) => {
    const contentType = req.headers["content-type"];
    return typeof contentType === "string" && contentType.includes("multipart/form-data");
  },
  limit: "20mb",
});

function splitBuffer(source: Buffer, separator: Buffer): Buffer[] {
  const parts: Buffer[] = [];
  let offset = 0;
  let index = source.indexOf(separator, offset);

  while (index !== -1) {
    parts.push(source.subarray(offset, index));
    offset = index + separator.length;
    index = source.indexOf(separator, offset);
  }

  parts.push(source.subarray(offset));
  return parts;
}

function stripTrailingCrlf(data: Buffer): Buffer {
  let end = data.length;
  while (end >= 2 && data[end - 2] === 13 && data[end - 1] === 10) {
    end -= 2;
  }
  return data.subarray(0, end);
}

function parseMultipartForm(req: Request): ParsedMultipartForm {
  const contentType = req.headers["content-type"];
  if (typeof contentType !== "string") {
    throw new Error("Missing multipart content type");
  }

  const boundaryMatch = contentType.match(/boundary=(?:\"([^\"]+)\"|([^;]+))/i);
  const boundary = boundaryMatch?.[1] || boundaryMatch?.[2];
  if (!boundary) {
    throw new Error("Missing multipart boundary");
  }

  if (!Buffer.isBuffer(req.body)) {
    throw new Error("Multipart body was not parsed as a buffer");
  }

  const delimiter = Buffer.from(`--${boundary}`);
  const fields: Record<string, string> = {};
  const files: MultipartFile[] = [];

  for (const rawPart of splitBuffer(req.body, delimiter)) {
    let part = rawPart;
    if (part.length >= 2 && part[0] === 13 && part[1] === 10) {
      part = part.subarray(2);
    }

    if (part.length === 0 || part.subarray(0, 2).toString("utf8") === "--") {
      continue;
    }

    const headerEnd = part.indexOf(Buffer.from("\r\n\r\n"));
    if (headerEnd === -1) {
      continue;
    }

    const headerText = part.subarray(0, headerEnd).toString("utf8");
    const body = stripTrailingCrlf(part.subarray(headerEnd + 4));
    const disposition = headerText.match(/content-disposition:\s*([^\r\n]+)/i)?.[1];
    const fieldName = disposition?.match(/name=\"([^\"]+)\"/i)?.[1];

    if (!fieldName) {
      continue;
    }

    const filename = disposition?.match(/filename=\"([^\"]*)\"/i)?.[1];
    const partContentType = headerText.match(/content-type:\s*([^\r\n]+)/i)?.[1]?.trim();

    if (filename !== undefined && filename !== "") {
      files.push({
        fieldName,
        filename,
        contentType: partContentType,
        data: body,
      });
    } else {
      fields[fieldName] = body.toString("utf8").trim();
    }
  }

  return { fields, files };
}

export const visionRouter = Router();

visionRouter.post(
  "/analyze",
  authenticateToken,
  aiRateLimit,
  multipartRawParser,
  async (req: AuthRequest, res: Response) => {
    try {
      const parsed = parseMultipartForm(req);
      const imageFile =
        parsed.files.find((file) => file.fieldName === "image") ||
        parsed.files.find((file) => file.fieldName === "file") ||
        parsed.files[0];

      if (!imageFile || imageFile.data.length === 0) {
        return res.status(400).json({ error: "An image file is required" });
      }

      const prompt = parsed.fields.prompt?.trim() || DEFAULT_USER_PROMPT;
      const imageBase64 = imageFile.data.toString("base64");
      const result = await callVision(DEFAULT_SYSTEM_PROMPT, prompt, imageBase64);

      return res.json({
        analysis: result.text,
        model: VISION_MODEL,
      });
    } catch (err: any) {
      console.error("Vision analyze route error:", err);
      return res.status(500).json({ error: "Failed to analyze image" });
    }
  },
);

