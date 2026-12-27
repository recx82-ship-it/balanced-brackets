"""Check whether brackets in a string are balanced."""

PAIRS = {")": "(", "]": "[", "}": "{"}
OPENING = set(PAIRS.values())


def is_balanced(text):
    stack = []
    for char in text:
        if char in OPENING:
            stack.append(char)
        elif char in PAIRS:
            if not stack or stack.pop() != PAIRS[char]:
                return False
    return not stack


if __name__ == "__main__":
    examples = ["()", "([]{})", "(]", "(((", ""]
    for example in examples:
        print(example, is_balanced(example))
