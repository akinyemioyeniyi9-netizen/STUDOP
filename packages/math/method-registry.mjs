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
    "workedExamples": [
      {
        "task": {
          "methodId": "M01",
          "value": "3.4",
          "power": "1"
        },
        "answer": "34",
        "witness": {
          "operation": "scale",
          "factor": "10",
          "result": "34"
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": "3.40",
        "expected": "incorrect"
      }
    ],
    "representations": [
      "place-value decomposition"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M01-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M01"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M02",
          "expression": "402-187",
          "left": "402",
          "right": "187"
        },
        "answer": "215",
        "witness": {
          "operation": "compensate-subtract",
          "adjustment": "13",
          "adjustedLeft": "415",
          "adjustedRight": "200",
          "result": "215"
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": "225",
        "expected": "incorrect"
      }
    ],
    "representations": [
      "column regrouping"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M02-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M01"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M03",
          "left": "23",
          "right": "14"
        },
        "answer": "322",
        "witness": {
          "operation": "distribute-product",
          "parts": [
            "10",
            "4"
          ],
          "products": [
            "230",
            "92"
          ],
          "result": "322"
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": "232",
        "expected": "incorrect"
      }
    ],
    "representations": [
      "area model"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M03-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M01"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M04",
          "dividend": "157",
          "divisor": "12"
        },
        "answer": {
          "quotient": "13",
          "remainder": "1"
        },
        "witness": {
          "operation": "division-remainder",
          "result": {
            "quotient": "13",
            "remainder": "1"
          }
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": {
          "quotient": "12",
          "remainder": "13"
        },
        "expected": "incorrect"
      }
    ],
    "representations": [
      "grouping"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M04-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M01"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M05",
          "expression": "-4-(-3)",
          "left": "-4",
          "right": "-3"
        },
        "answer": "-1",
        "witness": {
          "operation": "subtract-negative",
          "addend": "3",
          "result": "-1"
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": "-7",
        "expected": "incorrect"
      }
    ],
    "representations": [
      "number line"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M05-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M01"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M06",
          "kind": "factors",
          "value": "84"
        },
        "answer": {
          "factors": [
            "2",
            "2",
            "3",
            "7"
          ],
          "isPrime": false
        },
        "witness": {
          "operation": "prime-factors",
          "result": {
            "factors": [
              "2",
              "2",
              "3",
              "7"
            ],
            "isPrime": false
          }
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": {
          "factors": [
            "4",
            "3",
            "7"
          ],
          "isPrime": false
        },
        "expected": "incorrect"
      }
    ],
    "representations": [
      "factor tree"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M06-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M01"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M07",
          "expression": "24/6*2"
        },
        "answer": "8",
        "witness": {
          "operation": "reduce-operation",
          "before": "24/6*2",
          "after": "4*2"
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": "2",
        "expected": "incorrect"
      }
    ],
    "representations": [
      "bracketed expression"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M07-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M01",
      "M03",
      "M04"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M08",
          "fraction": [
            "6",
            "8"
          ]
        },
        "answer": "3/4",
        "witness": {
          "operation": "scale-fraction",
          "factor": "1/2",
          "result": [
            "3",
            "4"
          ]
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": "5/7",
        "expected": "incorrect"
      }
    ],
    "representations": [
      "fraction strips"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M08-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M01",
      "M03",
      "M04"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M09",
          "operator": "+",
          "left": [
            "2",
            "3"
          ],
          "right": [
            "1",
            "4"
          ]
        },
        "answer": "11/12",
        "witness": {
          "operation": "common-denominator",
          "left": [
            "8",
            "12"
          ],
          "right": [
            "3",
            "12"
          ],
          "result": "11/12"
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": "3/7",
        "expected": "incorrect"
      }
    ],
    "representations": [
      "fraction strips"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M09-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M01",
      "M03",
      "M04"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M10",
          "left": [
            "3",
            "5"
          ],
          "right": [
            "10",
            "9"
          ]
        },
        "answer": "2/3",
        "witness": {
          "operation": "fraction-product",
          "product": [
            "30",
            "45"
          ],
          "result": "2/3"
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": "13/14",
        "expected": "incorrect"
      }
    ],
    "representations": [
      "area model"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M10-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M01",
      "M03",
      "M04"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M11",
          "left": [
            "3",
            "4"
          ],
          "right": [
            "2",
            "5"
          ]
        },
        "answer": "15/8",
        "witness": {
          "operation": "reciprocal-product",
          "reciprocal": [
            "5",
            "2"
          ],
          "result": "15/8"
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": "8/15",
        "expected": "incorrect"
      }
    ],
    "representations": [
      "grouping"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M11-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M01",
      "M03",
      "M04"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M12",
          "decimal": "0.125"
        },
        "answer": "1/8",
        "witness": {
          "operation": "decimal-fraction",
          "fraction": [
            "125",
            "1000"
          ],
          "result": "1/8"
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": "1/10",
        "expected": "incorrect"
      }
    ],
    "representations": [
      "place-value table"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M12-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M01",
      "M03",
      "M04"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M13",
          "kind": "round",
          "value": "3.746",
          "places": 2,
          "mode": "halfAwayFromZero"
        },
        "answer": {
          "value": "3.75",
          "places": 2,
          "mode": "halfAwayFromZero"
        },
        "witness": {
          "operation": "round",
          "result": {
            "value": "3.75",
            "places": 2,
            "mode": "halfAwayFromZero"
          }
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": {
          "value": "3.74",
          "places": 2,
          "mode": "halfAwayFromZero"
        },
        "expected": "incorrect"
      }
    ],
    "representations": [
      "number line"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M13-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M02",
      "M03",
      "M05",
      "M07"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M14",
          "expression": "3x+5",
          "x": "-2"
        },
        "answer": "-1",
        "witness": {
          "operation": "substitute",
          "x": "-2",
          "result": "-1"
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": "11",
        "expected": "incorrect"
      }
    ],
    "representations": [
      "substitution table"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M14-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M02",
      "M03",
      "M05",
      "M07"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M15",
          "expression": "3x+2x-4"
        },
        "answer": "5x-4",
        "witness": {
          "operation": "collect",
          "result": "5x-4"
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": "5x+4",
        "expected": "incorrect"
      }
    ],
    "representations": [
      "algebra tiles"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M15-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M02",
      "M03",
      "M05",
      "M07"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M16",
          "expression": "3(x+2)"
        },
        "answer": "3x+6",
        "witness": {
          "operation": "expand",
          "result": "3x+6"
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": "3x+2",
        "expected": "incorrect"
      }
    ],
    "representations": [
      "area model"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M16-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M02",
      "M03",
      "M05",
      "M07"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M17",
          "equation": "3x+5=20"
        },
        "answer": "x=5",
        "witness": {
          "operation": "balance-subtract",
          "operand": "5",
          "result": "3x=15"
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": "x=20",
        "expected": "incorrect"
      }
    ],
    "representations": [
      "balance"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M17-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M05"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M18",
          "point": [
            "-2",
            "3"
          ]
        },
        "answer": [
          "-2",
          "3"
        ],
        "witness": {
          "operation": "coordinate",
          "horizontal": "-2",
          "vertical": "3",
          "result": [
            "-2",
            "3"
          ]
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": [
          "3",
          "-2"
        ],
        "expected": "incorrect"
      }
    ],
    "representations": [
      "coordinate grid"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M18-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M03",
      "M18"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M19",
          "shape": "triangleArea",
          "dimensions": [
            {
              "value": "8",
              "unit": "cm"
            },
            {
              "value": "3",
              "unit": "cm"
            }
          ],
          "perpendicularHeight": true,
          "outputUnit": "cm²"
        },
        "answer": {
          "value": "12",
          "unit": "cm²"
        },
        "witness": {
          "operation": "measure",
          "metres": [
            "0.08",
            "0.03"
          ],
          "siResult": {
            "value": "0.0012",
            "unit": "m²"
          },
          "result": {
            "value": "12",
            "unit": "cm²"
          }
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": {
          "value": "24",
          "unit": "cm²"
        },
        "expected": "incorrect"
      }
    ],
    "representations": [
      "tiled surface"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M19-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M08",
      "M09",
      "M10"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M20",
          "total": "35",
          "weights": [
            "2",
            "5"
          ]
        },
        "answer": [
          "10",
          "25"
        ],
        "witness": {
          "operation": "ratio-share",
          "weightTotal": "7",
          "unitShare": "5",
          "result": [
            "10",
            "25"
          ]
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": [
          "14",
          "21"
        ],
        "expected": "incorrect"
      }
    ],
    "representations": [
      "ratio bar"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M20-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M08",
      "M09",
      "M10"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M21",
          "percent": "15",
          "whole": "80"
        },
        "answer": "12",
        "witness": {
          "operation": "percentage-of",
          "multiplier": "0.15",
          "result": "12"
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": "15",
        "expected": "incorrect"
      }
    ],
    "representations": [
      "hundred grid"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M21-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M05",
      "M18"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M22",
          "type": "rotate",
          "point": [
            "2",
            "3"
          ],
          "centre": [
            "0",
            "0"
          ],
          "degrees": 90
        },
        "answer": [
          "-3",
          "2"
        ],
        "witness": {
          "operation": "transform",
          "relativePoint": [
            "2",
            "3"
          ],
          "transformedRelative": [
            "-3",
            "2"
          ],
          "result": [
            "-3",
            "2"
          ]
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": [
          "3",
          "-2"
        ],
        "expected": "incorrect"
      }
    ],
    "representations": [
      "coordinate grid"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M22-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M03",
      "M19"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M23",
          "dimensions": [
            {
              "value": "2",
              "unit": "cm"
            },
            {
              "value": "3",
              "unit": "cm"
            },
            {
              "value": "4",
              "unit": "cm"
            }
          ],
          "perpendicularDimensions": true,
          "outputUnit": "cm³"
        },
        "answer": {
          "value": "24",
          "unit": "cm³"
        },
        "witness": {
          "operation": "measure-volume",
          "metres": [
            "0.02",
            "0.03",
            "0.04"
          ],
          "siResult": {
            "value": "0.000024",
            "unit": "m³"
          },
          "result": {
            "value": "24",
            "unit": "cm³"
          }
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": {
          "value": "24",
          "unit": "m³"
        },
        "expected": "incorrect"
      }
    ],
    "representations": [
      "unit cubes"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M23-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M02",
      "M04",
      "M13"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M24",
          "data": [
            "2",
            "3",
            "3",
            "8"
          ]
        },
        "answer": {
          "mean": "4",
          "median": "3",
          "modes": [
            "3"
          ],
          "range": "6"
        },
        "witness": {
          "operation": "statistics",
          "ordered": [
            "2",
            "3",
            "3",
            "8"
          ],
          "total": "16",
          "count": "4",
          "result": {
            "mean": "4",
            "median": "3",
            "modes": [
              "3"
            ],
            "range": "6"
          }
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": {
          "mean": "3",
          "median": "4",
          "modes": [
            "3"
          ],
          "range": "6"
        },
        "expected": "incorrect"
      }
    ],
    "representations": [
      "ordered table"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M24-candidate",
      "P07-generated-oracle"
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
    "prerequisites": [
      "M04",
      "M08"
    ],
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
    "workedExamples": [
      {
        "task": {
          "methodId": "M25",
          "kind": "theoretical",
          "equallyLikely": true,
          "favourable": "3",
          "total": "6"
        },
        "answer": {
          "kind": "theoretical",
          "value": "1/2"
        },
        "witness": {
          "operation": "probability",
          "kind": "theoretical",
          "numerator": "3",
          "denominator": "6",
          "result": {
            "kind": "theoretical",
            "value": "1/2"
          }
        },
        "review": "candidate, not independently approved"
      }
    ],
    "counterexamples": [
      {
        "response": {
          "kind": "theoretical",
          "value": "1/3"
        },
        "expected": "incorrect"
      }
    ],
    "representations": [
      "outcome table"
    ],
    "notationRules": "Exact typed values; explicit units/domain/rounding as applicable",
    "oracleTests": [
      "M25-candidate",
      "P07-generated-oracle"
    ],
    "accessibilityEquivalent": "Structured text and exact numeric input; interface qualification pending",
    "reviewer": null,
    "publicationStatus": "candidate-unreviewed"
  }
];
function freeze(v){if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;}
export const METHODS=freeze(Object.fromEntries(records.map(r=>[r.id,r])));
