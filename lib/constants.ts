const DEFAULT_DIMENSIONS = ['Value for Money', 'Packaging', 'Shipping and Fulfillment'];

const CATEGORIES = [
  {
    group: 'Ingestible Supplements',
    items: [
      {
        label: 'Protein Powder',
        dimensions: [
          ...DEFAULT_DIMENSIONS,
          'Taste and Flavor',
          'Mixability',
          'Texture and Consistency',
          'Ingredients',
          'Digestibility'
        ]
      },
      {
        label: 'Greens / Superfood Powder',
        dimensions: [
          ...DEFAULT_DIMENSIONS,
          'Taste and Flavor',
          'Mixability',
          'Texture and Consistency',
          'Ingredients',
          'Digestibility'
        ]
      },
      {
        label: 'Vitamins & Minerals',
        dimensions: [
          ...DEFAULT_DIMENSIONS,
          'Ease of Swallowing',
          'Ingredient Quality',
          'Effectiveness',
          'Taste and Flavor',
          'Texture and Consistency',
          'Ingredients',
          'Digestibility'
        ]
      },
      {
        label: 'Herbal / Botanical Supplement',
        dimensions: [
          ...DEFAULT_DIMENSIONS,
          'Potency',
          'Effectiveness',
          'Ingredient Quality',
          'Purity and Sourcing',
          'Onset and Duration',
          'Digestibility',
          'Ease of Swallowing',
          'Ingredients'
        ]
      },
      {
        label: 'Functional Supplement',
        dimensions: [
          ...DEFAULT_DIMENSIONS,
          'Effectiveness',
          'Onset and Duration',
          'Ingredient Quality',
          'Potency',
          'Taste and Flavor',
          'Digestibility',
          'Side Effects',
          'Ingredients',
          'Ease of Use'
        ]
      }
    ]
  },
  {
    group: 'Edibles & Drinks',
    items: [
      {
        label: 'Gummies / Chewables',
        dimensions: [...DEFAULT_DIMENSIONS, 'Taste', 'Texture', 'Effectiveness']
      },
      {
        label: 'Functional Beverage',
        dimensions: [...DEFAULT_DIMENSIONS, 'Taste', 'Effectiveness', 'Energy and Focus']
      },
      {
        label: 'Nutrition Bars / Snacks',
        dimensions: [...DEFAULT_DIMENSIONS, 'Taste', 'Texture', 'Satiety', 'Ingredient Quality']
      }
    ]
  },
  {
    group: 'Topical & External Use',
    items: [
      {
        label: 'Topical Cream / Lotion',
        dimensions: [
          ...DEFAULT_DIMENSIONS,
          'Texture and Consistency',
          'Absorption',
          'Scent',
          'Effectiveness'
        ]
      },
      {
        label: 'Balm / Oil / Salve',
        dimensions: [
          ...DEFAULT_DIMENSIONS,
          'Texture and Consistency',
          'Absorption',
          'Scent',
          'Effectiveness'
        ]
      }
    ]
  },
  {
    group: 'Personal Care',
    items: [
      {
        label: 'Skin Care',
        dimensions: [...DEFAULT_DIMENSIONS, 'Effectiveness', 'Scent', 'Texture', 'Skin Feel']
      },
      {
        label: 'Oral Care',
        dimensions: [...DEFAULT_DIMENSIONS, 'Effectiveness', 'Taste and Flavor', 'Freshness']
      }
    ]
  },
  {
    group: 'Other',
    items: [
      {
        label: 'Wellness Accessory',
        dimensions: [
          ...DEFAULT_DIMENSIONS,
          'Build Quality',
          'Ease of Use',
          'Effectiveness',
          'Durability'
        ]
      },
      {
        label: 'Other / Not Listed',
        dimensions: [...DEFAULT_DIMENSIONS, 'Quality', 'Effectiveness']
      }
    ]
  }
];

export { CATEGORIES };
