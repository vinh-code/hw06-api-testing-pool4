# API test-generator pseudocode

Design draft for the specification-driven generator required at Bloom-AI G9.5.

```text
INPUT API specification, EShop requirements, selected operations, sample fixtures
PARSE operations by HTTP method and route
LINK each operation to its relevant FR and SEC rules
FOR each operation
    COLLECT documented inputs, response fields, and requirements
    RECORD conflicts and unspecified behavior for reviewer decisions
    MAP inputs to partitions and their meaningful boundaries
    MAP stateful operations to initial states, actions, and expected final states
    ADD authentication and role requirements applicable to the operation
    ASK the model to draft cases with source references and explicit expected results
    REJECT malformed, duplicate, or unsupported draft records
    REVIEW each case and record its VALID, INVALID, or INCOMPLETE decision
    APPLY corrections and accept independently authored student cases
    EXPORT approved cases and fixture references for Postman/Newman
RETURN case matrix, audit trail, and runnable collection
```
