import OpenAI from 'openai';

const summarizeReviews = async (reviewsData: TReview[]): Promise<string> => {
  const reviewsText = reviewsData.map((review) => review.text);

  const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });

  const response = await client.responses.create({
    model: 'gpt-5-nano',
    input:
      'Analyze the following reviews and provide a 2 sentence summary of the product: ' +
      reviewsText.join('\n')
  });

  return response.output_text;
};

export { summarizeReviews };
