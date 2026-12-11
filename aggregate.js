import * as d3 from "d3";

export const Alignments = Object.freeze({
  TOP_CW: "Top CW",
  TOP_CCW: "Top CCW",
  RIGHT_CW: "Right CW",
  RAND1_CW: "Rand1 CW",
  RAND2_CW: "Rand2 CW"
});

// Import data from csv
export const data = d3.csv(new URL("./tidied_data.csv", import.meta.url), { cache: "no-store" }).then(function(data) {
  data.forEach(function(d) {
    d.Actual = +d.Actual;
    d.Answer = +d.Answer;
  });
  return data;
});

export function filterByChart(percentages, alignments) {
    return data.then(function(data) {
        // Filter data based on percentage and alignments
        const filteredData = data.filter(d => percentages.includes(d.Actual) && alignments.includes(d.Alignment));
        return filteredData;
    });
}

export function filterByPercentages(percentages) {
    return data.then(function(data) {
        // Filter data based on percentage
        const filteredData = data.filter(d => percentages.includes(d.Actual));
        return filteredData;
    });
}

export function filterByAlignments(alignments) {
    return data.then(function(data) {
        // Filter data based on alignments
        const filteredData = data.filter(d => alignments.includes(d.Alignment));
        return filteredData;
    });
}

export function filterByRespondent(respondentID) {
    return data.then(function(data) {
        // Filter data based on respondent ID
        const filteredData = data.filter(d => d.RespondentID === respondentID);
        return filteredData;
    });
}

export function calcAverageError(data) {
    return data.reduce((acc, d) => acc + (d.Answer - d.Actual), 0) / data.length;
}

export function calcAverageAbsError(data) {
    return data.reduce((acc, d) => acc + Math.abs(d.Answer - d.Actual), 0) / data.length;
}

export function calcStdDevError(data) {
    const avgError = calcAverageError(data);
    const variance = data.reduce((acc, d) => acc + Math.pow((d.Answer - d.Actual) - avgError, 2), 0) / data.length;
    return Math.sqrt(variance);
}

export function calcMedianError(data) {
    const errors = data.map(d => d.Answer - d.Actual).sort((a, b) => a - b);
    if (errors.length % 2 === 0) {
        const mid1 = errors.length / 2 - 1;
        const mid2 = errors.length / 2;
        return (errors[mid1] + errors[mid2]) / 2;
    }
    else {
        return errors[Math.floor(errors.length / 2)];
    }
}

export function generateAnswerHistogram(data, round) {
    let histogram = {};
    for (const d of data) {
        histogram[Math.round(d.Answer / round) * round] = (histogram[Math.round(d.Answer / round) * round] || 0) + 1;
    }
    return histogram;
}