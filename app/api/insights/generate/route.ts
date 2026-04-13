import { NextResponse } from 'next/server';

import {
  canGenerateInsight,
  generateInsights,
  insertInsightToDb
} from '@/lib/services/insights';
import {
  getCategoryFromDb,
  getDimensionById,
  getProductCategoryDimensionId
} from '@/lib/services/trends';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { asin, dimensionId } = body as { asin?: string; dimensionId?: string };

    if (!asin?.trim() || !dimensionId?.trim()) {
      return NextResponse.json({ error: 'Missing asin or dimensionId' }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError
    } = await supabase.auth.getUser();

    if (authError || !user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const asinUpper = asin.trim().toUpperCase();
    const dimension = await getDimensionById(asinUpper, dimensionId.trim(), 'low');
    if (!dimension) {
      return NextResponse.json({ error: 'No reviews found in the last 30 days for this dimension.' }, { status: 404 });
    }

    const { data: product } = await supabase
      .from('amazon_products')
      .select('id, product_line, variant, product_categories (name)')
      .eq('asin', asinUpper)
      .single();

    if (!product?.id) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const productCategoryId = await getCategoryFromDb(asinUpper);
    if (!productCategoryId) {
      return NextResponse.json(
        { error: 'Product has no category. Assign a category to the product first.' },
        { status: 404 }
      );
    }

    const productCategoryDimensionId = await getProductCategoryDimensionId(
      productCategoryId,
      dimension.name,
      dimension.id
    );

    if (!productCategoryDimensionId) {
      return NextResponse.json(
        {
          error: 'Dimension not found in product category.',
          debug: { dimensionName: dimension.name, productCategoryId }
        },
        { status: 404 }
      );
    }

    const { allowed, lastCreatedAt } = await canGenerateInsight(
      product.id,
      productCategoryDimensionId
    );
    if (!allowed && lastCreatedAt) {
      return NextResponse.json(
        {
          error: 'An insight for this dimension was generated recently. Wait at least 7 days before generating again.',
          lastCreatedAt
        },
        { status: 429 }
      );
    }

    const pc = product.product_categories as { name: string } | { name: string }[] | null;
    const categoryName = Array.isArray(pc) ? pc[0]?.name : pc?.name;
    const productContext = [
      product.product_line,
      product.variant ? `— ${product.variant}` : null,
      categoryName ? `(${categoryName})` : null,
      `[ASIN: ${asinUpper}]`
    ].filter(Boolean).join(' ');
    const aggregatedDimension = {
      id: productCategoryDimensionId,
      name: dimension.name,
      avgScore: 0,
      totalConfidence: 0,
      evidence: dimension.evidence
    };

    const [generated] = await generateInsights(productContext, aggregatedDimension);
    if (!generated) {
      return NextResponse.json({ error: 'Failed to generate insight' }, { status: 500 });
    }

    const insightForDb = { ...generated, dimension_id: productCategoryDimensionId };
    await insertInsightToDb(product.id, insightForDb, user.id);

    return NextResponse.json({
      insight: {
        dimension_id: generated.dimension_id,
        text: generated.insight.text,
        evidence: generated.evidence
      }
    });
  } catch (err) {
    console.error('Error generating insight:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
