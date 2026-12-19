export const CROPS = [
  { id: 'wheat', label: 'Wheat', stage: 'Crown root initiation to tillering' },
  { id: 'mustard', label: 'Mustard', stage: 'Flowering to pod formation' },
  { id: 'potato', label: 'Potato', stage: 'Tuber bulking' },
  { id: 'vegetables', label: 'Vegetables', stage: 'Nursery and early growth' },
];

export const RECOMMENDATIONS = {
  wheat: [
    { title: 'Irrigate lightly before cold nights', detail: 'Moist soil holds heat better than dry soil and reduces frost injury.' },
    { title: 'Hold nitrogen top-dressing during dense fog', detail: 'Apply after fog clears so the crop can take it up.' },
    { title: 'Scout for yellow stripes on leaves', detail: 'Cool, humid weather can favour yellow rust. Check the field edges first.' },
  ],
  mustard: [
    { title: 'Check flowering shoots twice a week', detail: 'Look for clusters of aphids on the top 10 cm of shoots.' },
    { title: 'Avoid irrigation on frost-forecast nights', detail: 'Pods are sensitive at this stage. Irrigate in the afternoon if needed.' },
    { title: 'Keep field borders clear', detail: 'Weeds on bunds can host aphids and other pests.' },
  ],
  potato: [
    { title: 'Avoid evening irrigation', detail: 'Wet foliage overnight increases the risk of blight spreading.' },
    { title: 'Remove volunteer plants and culls', detail: 'Discarded tubers can be an early source of infection.' },
    { title: 'Follow your local spray advisory', detail: 'Use preventive sprays only as recommended by your agriculture department.' },
  ],
  vegetables: [
    { title: 'Cover nursery beds at night', detail: 'Use polythene or straw covers and remove them after sunrise.' },
    { title: 'Mulch around young plants', detail: 'Straw mulch keeps the root zone warmer.' },
    { title: 'Harvest leafy vegetables in the afternoon', detail: 'Leaves are drier and less prone to damage.' },
  ],
};
