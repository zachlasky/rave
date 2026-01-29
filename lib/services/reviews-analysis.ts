import OpenAI from 'openai';

import { CATEGORIES } from '@/lib/constants';

const getDimensions = (product: TProduct) => {
  const categoryGroup = CATEGORIES.find((group) =>
    group.items.some((item) => item.label === product.category)
  );
  const categoryItem = categoryGroup?.items.find((item) => item.label === product.category);
  const dimensions = categoryItem?.dimensions || [];

  return dimensions;
};

const summarizeReviews = async (reviewsData: TReview[], product: TProduct): Promise<string> => {
  const singleReview = reviewsData[4];
  const dimensions = getDimensions(product);

  const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });

  const response = await client.responses.create({
    model: 'gpt-5-nano',
    input: `
      ROLE
      You are a meticulous and unbiased product review analyst. Your job is to evaluate a SINGLE customer review and convert it into consistent, evidence-based numeric scores across multiple product-quality dimensions.
      You must be strict, conservative, and repeatable. Do not invent information. Do not use outside knowledge. Use ONLY what is explicitly stated or clearly implied in the review text and the provided metadata.
      
      CONTEXT
      Product metadata:
      - asin: ${singleReview.asin},
      - amazon_product_id: ${singleReview.amazon_product_id},
      - product_title: ${singleReview.product_title},
      - review_date: ${singleReview.date},
      - review_id: ${singleReview.review_id},
      - review_rating: ${singleReview.rating},
      - review_title: ${singleReview.title},
      - review_text: ${singleReview.text},
      - users_who_found_review_helpful: ${singleReview.number_of_helpful},
      
      TASK
      Analyze the single review above and score the product across the defined dimensions below.
      
      For EACH dimension:
      - Assign a numeric score from 0 to 10 OR null if there is insufficient evidence.
      - Assign a confidence score from 0.0 to 1.0.
      - Provide 1–3 short evidence snippets copied verbatim from the review (max 25 words each).
      - Provide short reasons explaining why the score was assigned.
      
      If the review does NOT clearly mention or imply a dimension:
      - Set "score" to null
      - Set "confidence" to 0
      - Set "reasons" to ["insufficient_evidence"]
      - Leave "evidence" empty
      
      SCORING RUBRIC (0–10)
      - 0–2 = very poor
      - 3–4 = poor
      - 5–6 = acceptable / mixed / neutral
      - 7–8 = good
      - 9–10 = excellent
      
      CALIBRATION RULES
      - Start from 5 and move only with evidence.
      - Strong language moves 2–4 points.
      - Mild language moves 1–2 points.
      - Multiple concrete details may adjust +1.
      - If star_rating conflicts with text, trust text and reduce confidence.
      - Absence of evidence is NOT neutrality.
      
      DIMENSIONS TO SCORE
      ${dimensions.map((dimension, index) => `${index + 1}) ${dimension}`).join('\n')}
      
      ADDITIONAL OUTPUTS
      - key_positives (max 3)
      - key_negatives (max 3)
      - is_spam_or_low_signal (boolean)
      - notes (short, optional)
      
      OUTPUT FORMAT (STRICT)
      Return ONLY valid JSON in the following structure:
      {
        "asin": "string",
        "amazon_product_id": "string",
        "review_date": "string",
        "review_id": "string",
        "language": "string",
        "dimensions": {
          ${dimensions
            .map(
              (dimension) =>
                `"${dimension}": { "score": <number 0-10 or null>, "confidence": <number 0.0-1.0>, "evidence": ["string"], "reasons": ["string"] }`
            )
            .join(',\n')}
        },
        "key_positives": ["string"],
        "key_negatives": ["string"],
        "is_spam_or_low_signal": <boolean>,
        "notes": "string"
      }
    `
  });

  return response.output_text;
};

export { summarizeReviews };
