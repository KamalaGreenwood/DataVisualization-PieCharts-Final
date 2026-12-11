import * as d3 from "d3";
import * as aggregate from "./aggregate.js";

// CHART SETTINGS
const width = 300;
const margin = 60;
const backgroundColor = "transparent";
const sliceColor = "#bbbbbb";
const restColor = "#ffffff";
const strokeColor = "#000000";
const strokeWidthPx = 3;
const dotRadiusPx = 0;
const percentages = [0.05, 0.1, 0.15, 0.25, 0.35, 0.4, 0.5, 0.6, 0.75, 0.85, 0.95];

// HISTOGRAM SETTINGS
const binRounding = 1;
const modeHeightPx = 50;
const tickOpacity = 0.65;
const tickGroups = [
    {
        id: "top-cw",
        label: "Top CW",
        alignments: [aggregate.Alignments.TOP_CW],
        color: "#e41a1c",
        visible: true
    },
    {
        id: "top-ccw",
        label: "Top CCW",
        alignments: [aggregate.Alignments.TOP_CCW],
        color: "#377eb8",
        visible: true
    },
    {
        id: "right-cw",
        label: "Right CW",
        alignments: [aggregate.Alignments.RIGHT_CW],
        color: "#4daf4a",
        visible: true
    },
    {
        id: "random-cw",
        label: "Random CW",
        alignments: [aggregate.Alignments.RAND1_CW, aggregate.Alignments.RAND2_CW],
        color: "#ff7f00",
        visible: true
    }
];

const tooltip = d3.select("body")
    .append("div")
    .attr("class", "chart-tooltip")
    .style("position", "fixed")
    .style("z-index", "1000")
    .style("pointer-events", "none")
    .style("opacity", 0)
    .style("background", "#2b2b2b")
    .style("color", "#fff")
    .style("padding", "6px 9px")
    .style("border", "1px solid #666")
    .style("border-radius", "4px")
    .style("box-shadow", "0 2px 8px rgba(0, 0, 0, 0.35)")
    .style("font-family", "Arial, sans-serif")
    .style("font-size", "13px")
    .style("white-space", "pre-line");

function createTickControls() {
    const controls = d3.select("#tick-controls")
        .style("display", "flex")
        .style("flex-wrap", "wrap")
        .style("align-items", "center")
        .style("gap", "4px 10px")
        .style("margin", "8px 0")
        .style("color", "#fff")
        .style("font", "14px Arial, sans-serif");

    controls.append("strong")
        .style("flex", "1 0 100%")
        .text("Tick overlays");

    for (const group of tickGroups) {
        const row = controls.append("div")
            .style("display", "flex")
            .style("align-items", "center")
            .style("gap", "5px");

        row.append("input")
            .attr("type", "checkbox")
            .property("checked", group.visible)
            .on("change", function() {
                group.visible = this.checked;
                d3.selectAll(`.tick-overlay-${group.id}`)
                    .style("display", group.visible ? null : "none");
                d3.selectAll(`.summary-group-${group.id}`)
                    .style("display", group.visible ? null : "none");
            });

        row.append("span")
            .style("color", group.color)
            .style("min-width", "150px")
            .text(group.label);
    }
}

/**
 * Draws a pie and overlays each alignment group's guesses using a shared top-start reference.
 * @param {number} percentage Fraction assigned to the highlighted slice, from 0 to 1.
 * @returns {Promise<void>} Resolves after the overlay ticks have been added.
 */
async function drawPieViz(percentage) {
    const card = d3.select("#main")
        .append("div")
        .attr("class", "pie-chart-card");
    const piePaths = generatePiePaths(percentage, 0, true, card);
    const chart = d3.select(piePaths.node().parentNode);
    const radius = width / 2 - margin;
    const datasets = await Promise.all(tickGroups.map(async group => {
        const rows = await aggregate.filterByChart([percentage * 100], group.alignments);
        const meanError = aggregate.calcAverageError(rows);
        return {
            group,
            histogram: aggregate.generateAnswerHistogram(rows, binRounding),
            total: rows.length,
            metrics: {
                averageAnswer: percentage * 100 + meanError,
                meanError,
                meanAbsoluteError: aggregate.calcAverageAbsError(rows),
                errorStandardDeviation: aggregate.calcStdDevError(rows),
                medianAnswer: percentage * 100 + aggregate.calcMedianError(rows)
            }
        };
    }));

    const strokeWidth = radius * 2 * Math.PI / (100 / binRounding);

    // Draw tick overlays for each alignment group's histogram
    for (const { group, histogram, total } of datasets) {
        const groupMaxCount = Math.max(1, ...Object.values(histogram));
        const tickLayer = chart.append("g")
            .attr("class", `tick-overlay tick-overlay-${group.id}`)
            .attr("opacity", tickOpacity)
            .style("display", group.visible ? null : "none");

        for (const [value, count] of Object.entries(histogram)) {
            const angle = Number(value) / 100 * 2 * Math.PI;
            const tickLength = count / groupMaxCount * modeHeightPx;

            tickLayer.append("line")
                .attr("x1", radius * Math.sin(angle))
                .attr("y1", -radius * Math.cos(angle))
                .attr("x2", (radius + tickLength) * Math.sin(angle))
                .attr("y2", -(radius + tickLength) * Math.cos(angle))
                .attr("stroke", group.color)
                .attr("stroke-width", `${strokeWidth}px`)
                .on("pointerenter pointermove", event => {
                    tooltip
                        .style("opacity", 1)
                        .style("left", `${event.clientX + 10}px`)
                        .style("top", `${event.clientY + 10}px`);
                    tooltip.selectAll("*").remove();
                    tooltip.append("div")
                        .style("font-weight", "bold")
                        .style("margin-bottom", "4px")
                        .text(`Guess: ${value}%`);

                    for (const dataset of datasets.filter(item => item.group.visible)) {
                        const responses = dataset.histogram[value] || 0;
                        const share = dataset.total === 0
                            ? 0
                            : responses / dataset.total * 100;
                        const row = tooltip.append("div")
                            .style("display", "flex")
                            .style("gap", "8px")
                            .style("justify-content", "space-between");
                        row.append("span")
                            .style("color", dataset.group.color)
                            .style("font-weight", "600")
                            .text(`${dataset.group.label}:`);
                        row.append("span")
                            .text(`${responses}/${dataset.total} (${share.toFixed(1)}%)`);
                    }
                })
                .on("pointerleave", () => tooltip.style("opacity", 0));
        }
    }

    // Draw aggregate data chart
    const summary = card.append("div")
        .attr("class", "chart-summary");
    const table = summary.append("div")
        .attr("class", "chart-summary-scroll")
        .append("table")
        .attr("class", "chart-summary-table");
    table.append("caption")
        .text(`Actual: ${percentage * 100}%`)
        .style("font-size", "14pt");

    const headers = [
        "Alignment",
        "Average answer",
        "Mean abs error",
        "Mean error",
        "Error std dev",
        "Median answer",
        "Records"
    ];
    const headerRow = table.append("thead").append("tr");
    for (const header of headers) {
        headerRow.append("th")
            .attr("scope", "col")
            .text(header);
    }

    const body = table.append("tbody");
    for (const { group, metrics, total } of datasets) {
        const row = body.append("tr")
            .attr("class", `summary-group summary-group-${group.id}`)
            .style("display", group.visible ? null : "none");

        row.append("th")
            .attr("scope", "row")
            .style("color", group.color)
            .text(group.label);
        row.append("td").text(`${metrics.averageAnswer.toFixed(2)}%`);
        row.append("td").text(`${metrics.meanAbsoluteError.toFixed(2)}%`);
        row.append("td").text(`${metrics.meanError.toFixed(2)}%`);
        row.append("td").text(`${metrics.errorStandardDeviation.toFixed(2)}%`);
        row.append("td").text(`${metrics.medianAnswer.toFixed(2)}%`);
        row.append("td").text(total);
    }
}

/**
 * Creates a pie chart for the given percentage, alignment, and direction.
 * @param {number} percentage Fraction assigned to the highlighted slice, from 0 to 1.
 * @param {number} alignmentDegrees Starting angle in degrees (0 is top, 90 is right).
 * @param {boolean} clockwise Whether the chart sweeps clockwise from the start angle.
 * @returns A D3 selection containing the generated SVG path elements.
 */
function generatePiePaths(percentage, alignmentDegrees, clockwise, container = d3.select("#main")) {
    const radius = width / 2 - margin;
    const startRadians = alignmentDegrees * (Math.PI / 180);
    const direction = clockwise ? 1 : -1;
    const endRadians = startRadians + direction * 2 * Math.PI;

    const chart = container
        .append("svg")
            .attr("width", width)
            .attr("height", width)
            .attr("viewBox", `0 0 ${width} ${width}`)
            .attr("class", "pie-chart-svg")
            .style("background-color", backgroundColor)
        .append("g")
            .attr("transform", `translate(${width / 2}, ${width / 2})`);

    const data = { slice: percentage, rest: 1 - percentage };

    // Key colors by slice name.
    const color = d3.scaleOrdinal()
        .domain(Object.keys(data))
        .range([sliceColor, restColor]);

    const pie = d3.pie()
        .value(d => d[1])
        .sort(null)
        .startAngle(startRadians)
        .endAngle(endRadians);
    const dataReady = pie(Object.entries(data));

    const paths = chart
        .selectAll("path")
        .data(dataReady)
        .join("path")
        .attr("d", d3.arc()
            .innerRadius(0)
            .outerRadius(radius))
        .attr("fill", d => color(d.data[0]))
        .attr("stroke", strokeColor)
        .style("stroke-width", `${strokeWidthPx}px`);

    // Place dot inside the highlighted slice, if requested.
    if (dotRadiusPx > 0) {
        const dotAngle = startRadians + direction * Math.PI * percentage;
        const dotDistance = radius * 0.66;
        chart.append("circle")
            .attr("cx", dotDistance * Math.sin(dotAngle))
            .attr("cy", -dotDistance * Math.cos(dotAngle))
            .attr("r", dotRadiusPx)
            .attr("fill", strokeColor);
    }
    return paths;
}

createTickControls();
await Promise.all(percentages.map(drawPieViz));