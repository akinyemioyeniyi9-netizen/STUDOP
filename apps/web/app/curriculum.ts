// STD-002 v1.1 sections 3–4: proposed unit sequence, not published lessons.
// No progress, lesson IDs or mastery evidence may be invented.
export const units=[
 {id:'U01',term:'Autumn',title:'Place value',anchor:26,summary:'Digit values, number composition, comparison and powers of ten.',prerequisites:['CUR-B01','CUR-B06']},
 {id:'U02',term:'Autumn',title:'Number properties',anchor:30,summary:'Factors, multiples, prime numbers, powers and roots.',prerequisites:['CUR-B02']},
 {id:'U03',term:'Autumn',title:'Integer and decimal computation',anchor:41,summary:'Arithmetic, signed integers, inverse operations and order of operations.',prerequisites:['CUR-B01','CUR-B02','U01']},
 {id:'U04',term:'Autumn',title:'Algebraic expressions and equations',anchor:56,summary:'Variables, substitution, expressions, brackets and equivalence.',prerequisites:['CUR-B06','U03']},
 {id:'U05',term:'Spring',title:'Coordinates',anchor:67,summary:'Ordered pairs, four quadrants, axes, scales and positional problems.',prerequisites:['CUR-B05','U03']},
 {id:'U06',term:'Spring',title:'Perimeter and area',anchor:73,summary:'Boundary length, surface area, units and composite polygons.',prerequisites:['CUR-B04','U03']},
 {id:'U07',term:'Spring',title:'Fraction arithmetic',anchor:80,summary:'Equivalent fractions, comparison, signed values and fraction operations.',prerequisites:['CUR-B02','CUR-B03','U03']},
 {id:'U08',term:'Summer',title:'Multiplicative relationships',anchor:98,summary:'Ratio, scaling, part-to-part and part-to-whole reasoning.',prerequisites:['U07','CUR-B03']},
 {id:'U09',term:'Summer',title:'Transformations',anchor:112,summary:'Translation, reflection, rotation and enlargement.',prerequisites:['U05','CUR-B04']}
] as const;
export const bridges=[
 ['CUR-B01','Whole-number place value and four operations'],
 ['CUR-B02','Multiplication facts and fractions of quantities'],
 ['CUR-B03','Decimal, fraction and percentage equivalence'],
 ['CUR-B04','Units, angle facts, familiar shapes and cuboid volume'],
 ['CUR-B05','Simple graphs, averages and elementary chance'],
 ['CUR-B06','Patterns, rounding and missing-number problems']
] as const;
export const sections=[
 ['dashboard','Dashboard','Your workspace overview'],
 ['learn','Learn','Explore the proposed Year 7 sequence'],
 ['practise','Practise','Independent and guided practice'],
 ['challenges','Challenges','Private learning challenges'],
 ['progress','Progress','Evidence-based mastery and revision'],
 ['resources','Resources','Learning resources and future offline packs']
] as const;
export type Section=typeof sections[number][0];
export const sectionTitle=(id:string)=>sections.find(s=>s[0]===id)?.[1]??'Workspace';
