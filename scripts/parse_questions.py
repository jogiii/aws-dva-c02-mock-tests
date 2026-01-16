#!/usr/bin/env python3
"""
Parse AWS DVA-C02 practice test questions from README.md and create mock tests.
"""

import re
import json
import random
from pathlib import Path

def parse_questions(readme_path):
    """Parse all questions from the README.md file."""

    with open(readme_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Split content by questions (### headers that start with question text)
    # Pattern to match questions - they start with ### and contain a question mark
    question_pattern = r'###\s+(.+?\?.*?)(?=\n\n\*\*\[⬆ Back to Top\])'

    questions = []

    # Find all question blocks
    blocks = re.split(r'\n###\s+', content)

    question_id = 0
    for block in blocks[1:]:  # Skip the first part (header content)
        # Check if this block contains a question (has options with checkboxes)
        if '- [ ]' in block or '- [x]' in block:
            question_id += 1

            # Split the block into question text and options
            lines = block.strip().split('\n')

            # Get question text (everything before the first option)
            question_lines = []
            option_lines = []
            in_options = False

            for line in lines:
                if line.strip().startswith('- [ ]') or line.strip().startswith('- [x]'):
                    in_options = True
                    option_lines.append(line)
                elif in_options:
                    # Check if it's a continuation of options or back to top link
                    if line.strip().startswith('- [ ]') or line.strip().startswith('- [x]'):
                        option_lines.append(line)
                    elif '**[⬆ Back to Top]' in line:
                        break
                    elif line.strip():  # Non-empty line that's not an option
                        option_lines.append(line)  # Continuation of previous option
                else:
                    if '**[⬆ Back to Top]' not in line:
                        question_lines.append(line)

            # Parse question text
            question_text = '\n'.join(question_lines).strip()

            # Handle image references in question text
            image_match = re.search(r'!\[.*?\]\((.*?)\)', question_text)
            image_url = None
            if image_match:
                image_url = image_match.group(1)
                # Convert local path to GitHub raw URL
                if not image_url.startswith('http'):
                    image_url = f"https://raw.githubusercontent.com/Ditectrev/Amazon-Web-Services-AWS-Developer-Associate-DVA-C02-Practice-Tests-Exams-Questions-Answers/main/{image_url}"

            # Remove image markdown from question text for cleaner display
            question_text_clean = re.sub(r'!\[.*?\]\(.*?\)', '', question_text).strip()

            # Parse options
            options = []
            correct_answers = []
            current_option = None

            for line in option_lines:
                line = line.strip()
                if line.startswith('- [x]'):
                    option_text = line[5:].strip()
                    options.append(option_text)
                    correct_answers.append(len(options) - 1)  # 0-indexed
                elif line.startswith('- [ ]'):
                    option_text = line[5:].strip()
                    options.append(option_text)
                elif line and options:  # Continuation of previous option
                    options[-1] += ' ' + line

            if options and question_text_clean:
                question_obj = {
                    'id': question_id,
                    'question': question_text_clean,
                    'options': options,
                    'correctAnswers': correct_answers,
                    'isMultiSelect': len(correct_answers) > 1
                }

                if image_url:
                    question_obj['image'] = image_url

                questions.append(question_obj)

    return questions


def create_mock_tests(questions, num_tests=6):
    """Divide questions into mock tests without repetition."""

    # Shuffle questions
    shuffled = questions.copy()
    random.seed(42)  # For reproducibility
    random.shuffle(shuffled)

    # Calculate questions per test
    total_questions = len(shuffled)
    base_per_test = total_questions // num_tests
    remainder = total_questions % num_tests

    mock_tests = []
    start_idx = 0

    for i in range(num_tests):
        # Distribute remainder questions across first few tests
        questions_in_this_test = base_per_test + (1 if i < remainder else 0)
        end_idx = start_idx + questions_in_this_test

        test_questions = shuffled[start_idx:end_idx]

        mock_test = {
            'id': i + 1,
            'name': f'Mock Test {i + 1}',
            'description': f'AWS DVA-C02 Practice Test - {len(test_questions)} Questions',
            'duration': 65 * 60,  # 65 minutes in seconds (like real exam)
            'passingScore': 72,  # 72% passing score
            'questions': test_questions
        }

        mock_tests.append(mock_test)
        start_idx = end_idx

    return mock_tests


def main():
    script_dir = Path(__file__).parent
    readme_path = script_dir / 'README.md'
    output_path = script_dir.parent / 'src' / 'data'

    print(f"Parsing questions from {readme_path}...")
    questions = parse_questions(readme_path)
    print(f"Found {len(questions)} questions")

    print(f"Creating 6 mock tests...")
    mock_tests = create_mock_tests(questions, num_tests=6)

    # Print distribution
    for test in mock_tests:
        print(f"  {test['name']}: {len(test['questions'])} questions")

    # Create output directory if it doesn't exist
    output_path.mkdir(parents=True, exist_ok=True)

    # Save to JSON
    output_file = output_path / 'mockTests.json'
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump({
            'totalQuestions': len(questions),
            'mockTests': mock_tests
        }, f, indent=2, ensure_ascii=False)

    print(f"Saved mock tests to {output_file}")

    # Also create a summary file
    summary = {
        'totalQuestions': len(questions),
        'totalMockTests': len(mock_tests),
        'questionsPerTest': [len(t['questions']) for t in mock_tests],
        'multiSelectQuestions': sum(1 for q in questions if q['isMultiSelect']),
        'singleSelectQuestions': sum(1 for q in questions if not q['isMultiSelect']),
        'questionsWithImages': sum(1 for q in questions if 'image' in q)
    }

    summary_file = output_path / 'summary.json'
    with open(summary_file, 'w', encoding='utf-8') as f:
        json.dump(summary, f, indent=2)

    print(f"Saved summary to {summary_file}")
    print(f"\nSummary:")
    print(f"  Total Questions: {summary['totalQuestions']}")
    print(f"  Multi-select Questions: {summary['multiSelectQuestions']}")
    print(f"  Single-select Questions: {summary['singleSelectQuestions']}")
    print(f"  Questions with Images: {summary['questionsWithImages']}")


if __name__ == '__main__':
    main()

