const records=[
  {
    "id": "M01",
    "version": "0.1.0",
    "objective": "Place value and scaling",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "base-ten scale",
    "transformations": [
      "scale"
    ],
    "preconditions": "exact scale by power of ten",
    "prohibitedTransformations": [
      "digit insertion"
    ],
    "alternativeMethods": [
      "place-value decomposition"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "place-value decomposition"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M01-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M02",
    "version": "0.1.0",
    "objective": "Addition and subtraction",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "conserve value",
    "transformations": [
      "partition-add",
      "compensate-subtract"
    ],
    "preconditions": "partition or compensated difference",
    "prohibitedTransformations": [
      "uncompensated adjustment"
    ],
    "alternativeMethods": [
      "column regrouping"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "column regrouping"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M02-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M03",
    "version": "0.1.0",
    "objective": "Multiplication",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "distributivity",
    "transformations": [
      "distribute-product"
    ],
    "preconditions": "complete partial products",
    "prohibitedTransformations": [
      "omitted partial products"
    ],
    "alternativeMethods": [
      "area model"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "area model"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M03-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M04",
    "version": "0.1.0",
    "objective": "Division",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "quotient and remainder",
    "transformations": [
      "division-remainder"
    ],
    "preconditions": "dividend = divisor × quotient + remainder; 0 ≤ remainder < divisor",
    "prohibitedTransformations": [
      "zero divisor or out-of-range remainder"
    ],
    "alternativeMethods": [
      "grouping"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "grouping"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M04-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M05",
    "version": "0.1.0",
    "objective": "Signed numbers",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "signed operation",
    "transformations": [
      "subtract-negative"
    ],
    "preconditions": "subtract negative equals add positive",
    "prohibitedTransformations": [
      "incorrect sign"
    ],
    "alternativeMethods": [
      "number line"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "number line"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M05-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M06",
    "version": "0.1.0",
    "objective": "Factors and powers",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "prime decomposition / exact roots",
    "transformations": [
      "prime-factors",
      "principal-root"
    ],
    "preconditions": "prime factors multiply to original; nonnegative root",
    "prohibitedTransformations": [
      "1 prime or negative principal root"
    ],
    "alternativeMethods": [
      "factor tree"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "factor tree"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M06-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M07",
    "version": "0.1.0",
    "objective": "Operation order",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "precedence",
    "transformations": [
      "reduce-operation"
    ],
    "preconditions": "replace one eligible operation with its exact value",
    "prohibitedTransformations": [
      "premature low precedence operation"
    ],
    "alternativeMethods": [
      "bracketed expression"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "bracketed expression"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M07-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M08",
    "version": "0.1.0",
    "objective": "Equivalent fractions",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "nonzero common factor",
    "transformations": [
      "scale-fraction"
    ],
    "preconditions": "multiply or divide both numerator and denominator by same nonzero factor",
    "prohibitedTransformations": [
      "additive cancellation"
    ],
    "alternativeMethods": [
      "fraction strips"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "fraction strips"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M08-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M09",
    "version": "0.1.0",
    "objective": "Fraction addition/subtraction",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "common units",
    "transformations": [
      "common-denominator"
    ],
    "preconditions": "equivalent fractions with common denominator, correct sum/difference",
    "prohibitedTransformations": [
      "adding denominators"
    ],
    "alternativeMethods": [
      "fraction strips"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "fraction strips"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M09-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M10",
    "version": "0.1.0",
    "objective": "Fraction multiplication",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "product of numerators and denominators",
    "transformations": [
      "fraction-product"
    ],
    "preconditions": "multiply numerators and denominators",
    "prohibitedTransformations": [
      "invalid cancellation"
    ],
    "alternativeMethods": [
      "area model"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "area model"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M10-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M11",
    "version": "0.1.0",
    "objective": "Fraction division",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "reciprocal of nonzero divisor",
    "transformations": [
      "reciprocal-product"
    ],
    "preconditions": "multiply by divisor reciprocal",
    "prohibitedTransformations": [
      "invert dividend"
    ],
    "alternativeMethods": [
      "grouping"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "grouping"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M11-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M12",
    "version": "0.1.0",
    "objective": "Decimal/fraction conversion",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "place-value denominator",
    "transformations": [
      "decimal-fraction"
    ],
    "preconditions": "exact fraction using decimal coefficient and power of ten",
    "prohibitedTransformations": [
      "round recurring value as exact"
    ],
    "alternativeMethods": [
      "place-value table"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "place-value table"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M12-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M13",
    "version": "0.1.0",
    "objective": "Comparison and rounding",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "exact comparison; stated rounding",
    "transformations": [
      "compare",
      "round"
    ],
    "preconditions": "explicit order or rounding convention",
    "prohibitedTransformations": [
      "unstated precision"
    ],
    "alternativeMethods": [
      "number line"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "number line"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M13-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M14",
    "version": "0.1.0",
    "objective": "Algebraic substitution",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "preserve original domain",
    "transformations": [
      "substitute"
    ],
    "preconditions": "replace variable with specified exact value",
    "prohibitedTransformations": [
      "sign or domain error"
    ],
    "alternativeMethods": [
      "substitution table"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "substitution table"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M14-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M15",
    "version": "0.1.0",
    "objective": "Collecting like terms",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "same monomial powers",
    "transformations": [
      "collect"
    ],
    "preconditions": "coefficient collection within supported polynomials",
    "prohibitedTransformations": [
      "combine unlike terms"
    ],
    "alternativeMethods": [
      "algebra tiles"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "algebra tiles"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M15-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M16",
    "version": "0.1.0",
    "objective": "Distributivity and factorisation",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "exact expansion or common factors",
    "transformations": [
      "expand",
      "factor"
    ],
    "preconditions": "preserve expression and original domain",
    "prohibitedTransformations": [
      "omit term"
    ],
    "alternativeMethods": [
      "area model"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "area model"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M16-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M17",
    "version": "0.1.0",
    "objective": "Equation balance (supplemental depth)",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "reversible same operation",
    "transformations": [
      "balance-add",
      "balance-subtract",
      "balance-multiply",
      "balance-divide"
    ],
    "preconditions": "apply identical operation to both sides; nonzero scale",
    "prohibitedTransformations": [
      "one-sided or zero scaling"
    ],
    "alternativeMethods": [
      "balance"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "balance"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M17-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M18",
    "version": "0.1.0",
    "objective": "Coordinates",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "ordered horizontal and vertical components",
    "transformations": [
      "coordinate"
    ],
    "preconditions": "preserve axis order",
    "prohibitedTransformations": [
      "swap axes"
    ],
    "alternativeMethods": [
      "coordinate grid"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "coordinate grid"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M18-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M19",
    "version": "0.1.0",
    "objective": "Perimeter and area",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "consistent units and geometry",
    "transformations": [
      "measure"
    ],
    "preconditions": "supported geometry and perpendicular height when required",
    "prohibitedTransformations": [
      "wrong dimension"
    ],
    "alternativeMethods": [
      "tiled surface"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "tiled surface"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M19-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M20",
    "version": "0.1.0",
    "objective": "Ratio and scaling",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "proportional sharing",
    "transformations": [
      "ratio-share"
    ],
    "preconditions": "positive weights; total conserved",
    "prohibitedTransformations": [
      "wrong reference whole"
    ],
    "alternativeMethods": [
      "ratio bar"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "ratio bar"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M20-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M21",
    "version": "0.1.0",
    "objective": "Percentages (bridge/supplemental)",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "specified reference whole",
    "transformations": [
      "percentage-of"
    ],
    "preconditions": "percent divided by 100 times whole",
    "prohibitedTransformations": [
      "wrong whole"
    ],
    "alternativeMethods": [
      "hundred grid"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "hundred grid"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M21-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M22",
    "version": "0.1.0",
    "objective": "Transformations",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "specified centre/vector/axis",
    "transformations": [
      "transform"
    ],
    "preconditions": "exact coordinate transform",
    "prohibitedTransformations": [
      "wrong centre or direction"
    ],
    "alternativeMethods": [
      "coordinate grid"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "coordinate grid"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M22-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M23",
    "version": "0.1.0",
    "objective": "Volume (bridge)",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "three perpendicular dimensions",
    "transformations": [
      "measure-volume"
    ],
    "preconditions": "cuboid volume with cubic units",
    "prohibitedTransformations": [
      "wrong units or height"
    ],
    "alternativeMethods": [
      "unit cubes"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "unit cubes"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M23-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M24",
    "version": "0.1.0",
    "objective": "Statistics (bridge/supplemental)",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "ordered data / count",
    "transformations": [
      "statistics"
    ],
    "preconditions": "exact mean median mode and range; ties explicit",
    "prohibitedTransformations": [
      "mean/median confusion"
    ],
    "alternativeMethods": [
      "ordered table"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "ordered table"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M24-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "M25",
    "version": "0.1.0",
    "objective": "Probability (bridge/supplemental)",
    "domain": "Bounded exact rational or single-variable real domain as applicable; explicit structured task",
    "requiredInputForm": "Structured task and operation-specific witness; no free-text reasoning inference",
    "prerequisites": [],
    "invariant": "equally likely vs observed",
    "transformations": [
      "probability"
    ],
    "preconditions": "favourable/total for equally likely; relative frequency separate",
    "prohibitedTransformations": [
      "assume unequal outcomes equally likely"
    ],
    "alternativeMethods": [
      "outcome table"
    ],
    "workedExamples": [],
    "counterexamples": [],
    "representations": [
      "outcome table"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M25-candidate"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  }
];
function freeze(v){if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;}
export const METHODS=freeze(Object.fromEntries(records.map(r=>[r.id,r])));
