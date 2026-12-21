#include "ExpressionParser.h"

#include <ctype.h>

EquationParts parse_equation(const char expression[])
{
    /* A false result means that the input is not a complete equation. */
    EquationParts result = {0};
    if (expression == NULL) {
        return result;
    }

    size_t length = 0;
    size_t equals = 0;
    bool found_equals = false;

    /* Count characters and find exactly one equals sign. */
    while (expression[length] != '\0') {
        if (expression[length] == '=') {
            if (found_equals) {
                return result;
            }
            equals = length;
            found_equals = true;
        }
        length++;
    }
    if (!found_equals) {
        return result;
    }

    /* Each side starts as a range: start is included, end is excluded. */
    size_t left_start = 0;
    size_t left_end = equals;
    size_t right_start = equals + 1;
    size_t right_end = length;

    /* Move the range boundaries past surrounding whitespace. */
    while (left_start < left_end && isspace((unsigned char)expression[left_start])) {
        left_start++;
    }
    while (left_end > left_start && isspace((unsigned char)expression[left_end - 1])) {
        left_end--;
    }
    while (right_start < right_end && isspace((unsigned char)expression[right_start])) {
        right_start++;
    }
    while (right_end > right_start && isspace((unsigned char)expression[right_end - 1])) {
        right_end--;
    }

    /* Check after trimming, so a whitespace-only side is also rejected. */
    if (left_start == left_end || right_start == right_end) {
        return result;
    }

    /* Return the position and length of each side without changing the input. */
    result.valid = true;
    result.lhs_start = left_start;
    result.lhs_length = left_end - left_start;
    result.rhs_start = right_start;
    result.rhs_length = right_end - right_start;
    return result;
}
