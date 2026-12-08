import csv

PROGRESS_INDEX = 4
FIRST_QUESTION_INDEX = 19
LAST_QUESTION_INDEX = 74
DISPLAY_ORDER_INDEX = 75

def extract_pie_chart_info(qid: str) -> tuple[str, int]:
    qid_split = qid.split(' ')
    alignment = qid_split[0] + ' ' + qid_split[1]
    actual = int(qid_split[2])
    return (alignment, actual)


def extract_question_index(qid: str, qdo: str) -> int:
    qdo_split = qdo.replace('||', '|').split('|')
    question_index = qdo_split.index(qid)
    return question_index


with open('A3 Pie Chart Ordered.csv', 'r') as infile, open('tidied_data.csv', 'w', newline='') as outfile:
    reader = csv.reader(infile)
    writer = csv.writer(outfile)

    # Write the header row to the output file
    writer.writerow(['Alignment', 'Actual', 'Answer', 'QuestionIndex', 'RespondentID'])

    # Get pie chart information from header
    pie_chart_info = list(enumerate(
        next(reader)[FIRST_QUESTION_INDEX:LAST_QUESTION_INDEX + 1],
        start=FIRST_QUESTION_INDEX
    ))
    pie_chart_info = [(column_index, qid) for column_index, qid in pie_chart_info if qid != 'QID43']

    # Skip other header rows
    next(reader)
    next(reader)

    # Each row in raw data is per respondent
    for respondent_id, row in enumerate(reader):
        # End if empty rows are encountered
        if not any(row):
            break

        # Skip row if the progress is not 100%
        if (row[PROGRESS_INDEX] != '100'):
            continue

        # Write a tidy row for each question
        for column_index, qid in pie_chart_info:
            answer = row[column_index]
            if answer:
                alignment, actual = extract_pie_chart_info(qid)
                question_index = extract_question_index(qid, row[DISPLAY_ORDER_INDEX])
                writer.writerow([alignment, actual, answer, question_index, respondent_id])
