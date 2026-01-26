const CATEGORIES = [
  {
    group: 'Ingestible Supplements',
    items: [
      {
        label: 'Protein Powder',
        dimensions: [
          'Taste',
          'Mixability',
          'Texture',
          'Ingredient Quality',
          'Digestibility',
          'Value for Money'
        ]
      },
      {
        label: 'Greens / Superfood Powder',
        dimensions: [
          'Taste',
          'Mixability',
          'Ingredient Profile',
          'Energy & Focus',
          'Value for Money'
        ]
      },
      {
        label: 'Vitamins & Minerals',
        dimensions: ['Ease of Swallowing', 'Ingredient Quality', 'Effectiveness', 'Value for Money']
      },
      {
        label: 'Herbal / Botanical Supplement',
        dimensions: ['Potency', 'Effectiveness', 'Ingredient Quality', 'Value for Money']
      },
      {
        label: 'Functional Supplement',
        dimensions: ['Effectiveness', 'Onset & Duration', 'Ingredient Quality', 'Value for Money']
      }
    ]
  },
  {
    group: 'Edibles & Drinks',
    items: [
      {
        label: 'Gummies / Chewables',
        dimensions: ['Taste', 'Texture', 'Effectiveness', 'Value for Money']
      },
      {
        label: 'Functional Beverage',
        dimensions: ['Taste', 'Effectiveness', 'Energy & Focus', 'Value for Money']
      },
      {
        label: 'Nutrition Bars / Snacks',
        dimensions: ['Taste', 'Texture', 'Satiety', 'Ingredient Quality', 'Value for Money']
      }
    ]
  },
  {
    group: 'Topical & External Use',
    items: [
      {
        label: 'Topical Cream / Lotion',
        dimensions: [
          'Texture & Consistency',
          'Absorption',
          'Scent',
          'Effectiveness',
          'Value for Money'
        ]
      },
      {
        label: 'Balm / Oil / Salve',
        dimensions: ['Texture', 'Scent', 'Absorption', 'Effectiveness', 'Value for Money']
      }
    ]
  },
  {
    group: 'Personal Care',
    items: [
      {
        label: 'Skin Care',
        dimensions: ['Effectiveness', 'Scent', 'Texture', 'Skin Feel', 'Value for Money']
      },
      {
        label: 'Oral Care',
        dimensions: ['Effectiveness', 'Taste & Flavor', 'Freshness', 'Value for Money']
      }
    ]
  },
  {
    group: 'Other',
    items: [
      {
        label: 'Wellness Accessory',
        dimensions: [
          'Build Quality',
          'Ease of Use',
          'Effectiveness',
          'Durability',
          'Value for Money'
        ]
      },
      {
        label: 'Other / Not Listed',
        dimensions: ['Quality', 'Effectiveness', 'Value for Money']
      }
    ]
  }
];

export { CATEGORIES };
