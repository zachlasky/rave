/**
 * Mock review analysis: 4 entries per month for 2025.
 * Each entry has all 6 dimensions; scores vary so trend graphs show variance.
 */

const reviewAnalysisData = [
  // January 2025
  {
    review_date: 'January 1, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":5,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":7,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":6,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":6,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'January 2, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":6,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":9,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":5,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":7,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'January 3, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":5,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":7,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":6,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":6,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":9,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'January 4, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":6,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":9,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":5,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  // February 2025
  {
    review_date: 'February 1, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":6,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":7,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":6,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'February 2, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":7,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":9,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":7,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":6,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":9,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'February 3, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":6,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":6,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'February 4, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":7,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":9,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":9,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":7,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":9,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  // March 2025
  {
    review_date: 'March 1, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":6,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":7,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'March 2, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":7,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":9,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":6,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":8,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":9,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'March 3, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":7,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":9,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":7,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'March 4, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":8,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":9,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":7,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":8,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":9,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  // April 2025
  {
    review_date: 'April 1, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":7,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":9,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":7,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":9,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'April 2, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":8,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":9,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":8,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":8,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":9,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'April 3, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":7,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":9,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":7,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'April 4, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":8,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":9,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":9,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":8,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":8,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":9,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  // May 2025
  {
    review_date: 'May 1, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":8,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":9,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":8,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":8,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":9,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'May 2, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":7,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":9,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":9,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":7,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":8,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":9,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'May 3, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":8,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":9,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":8,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":9,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":9,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'May 4, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":8,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":9,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":8,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":8,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":10,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  // June 2025 (peak)
  {
    review_date: 'June 1, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":8,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":9,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":9,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":8,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":8,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":9,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'June 2, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":9,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":9,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":10,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":8,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":9,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":9,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'June 3, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":8,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":9,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":9,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":9,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":8,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":10,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'June 4, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":9,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":10,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":9,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":8,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":9,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":9,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  // July 2025
  {
    review_date: 'July 1, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":8,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":9,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":7,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":8,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":9,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'July 2, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":7,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":9,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":8,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'July 3, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":8,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":9,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":7,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":8,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":9,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'July 4, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":7,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":8,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":8,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  // August 2025
  {
    review_date: 'August 1, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":7,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":7,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'August 2, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":7,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":7,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":9,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":6,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'August 3, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":6,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":7,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":8,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":9,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'August 4, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":7,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":7,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  // September 2025
  {
    review_date: 'September 1, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":6,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":7,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":6,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'September 2, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":7,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":7,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":7,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":7,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'September 3, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":6,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":7,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":6,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":8,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'September 4, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":7,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":7,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  // October 2025
  {
    review_date: 'October 1, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":6,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":7,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":7,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":6,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":6,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":7,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'October 2, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":6,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":7,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":6,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":7,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'October 3, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":7,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":7,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":7,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":6,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'October 4, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":6,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":7,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":6,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":7,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  // November 2025
  {
    review_date: 'November 1, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":5,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":6,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":7,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":5,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":6,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":7,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'November 2, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":6,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":7,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":7,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":6,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":6,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'November 3, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":5,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":6,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":5,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":7,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'November 4, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":6,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":7,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":7,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":6,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":6,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  // December 2025
  {
    review_date: 'December 1, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":6,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":7,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":6,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'December 2, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":6,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":7,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":7,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":7,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":7,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'December 3, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":7,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":8,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":6,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  },
  {
    review_date: 'December 4, 2025',
    dimensions:
      '[{"id":"7021d1f3-b3af-4cbc-bf31-dbce7c71f458","name":"Value for Money","score":6,"reasons":["fair price"],"evidence":["excellent value"],"confidence":0.8},{"id":"08b56c79-e70b-45e0-a6dd-ba2e3780534c","name":"Texture","score":7,"reasons":["smooth glide"],"evidence":["non-greasy"],"confidence":0.75},{"id":"feecbfbc-32fa-4034-a93a-298efcaf0f4c","name":"Absorption","score":8,"reasons":["absorbs well"],"evidence":["no residue"],"confidence":0.9},{"id":"500d4812-8294-4d8f-97cf-966e6b3a920a","name":"Scent","score":7,"reasons":["pleasant"],"evidence":["natural oils"],"confidence":0.8},{"id":"9643d429-000c-47c5-8be9-9985d2ea7105","name":"Packaging","score":7,"reasons":["pump bottle"],"evidence":["easy application"],"confidence":0.8},{"id":"30d645b1-b5bd-4250-b7f2-89f258547207","name":"Effectiveness","score":8,"reasons":["effective"],"evidence":["post-workout recovery"],"confidence":0.9}]'
  }
];

export { reviewAnalysisData };
