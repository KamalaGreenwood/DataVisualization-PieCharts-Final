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
const randAlignmentMinDegreesFromCardinal = 10;


/**
 * Creates a pie chart for the given percentage, alignment, and direction.
 * @param {number} percentage Fraction assigned to the highlighted slice, from 0 to 1.
 * @param {number} alignmentDegrees Starting angle in degrees (0 is top, 90 is right).
 * @param {boolean} clockwise Whether the chart sweeps clockwise from the start angle.
 * @returns A D3 selection containing the generated SVG path elements.
 */
function generatePiePaths(percentage, alignmentDegrees, clockwise) {
    const radius = width / 2 - margin;
    const startRadians = alignmentDegrees * (Math.PI / 180);
    const direction = clockwise ? 1 : -1;
    const endRadians = startRadians + direction * 2 * Math.PI;

    const chart = d3.select("#main")
        .append("svg")
            .attr("width", width)
            .attr("height", width)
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

// Generate pie charts of the alignments and directions of interest for each percentage.
for (const p of percentages) {
    // Top alignment, clockwise.
    generatePiePaths(p, 0, true);

    // Top alignment, counterclockwise.
    //generatePiePaths(p, 0, false);

    // Right alignment, clockwise.
    //generatePiePaths(p, 0, true);

    // Two random alignments, clockwise.
    // for (let i = 1; i <= 2; i++) {
    //     const quadrant = Math.floor(Math.random() * 4);
    //     const offsetDegrees = Math.floor(Math.random() * (90 - 2 * randAlignmentMinDegreesFromCardinal)) + randAlignmentMinDegreesFromCardinal;
    //     const alignmentDegrees = quadrant * 90 + offsetDegrees;
    //     generatePiePaths(p, alignmentDegrees, true);
    // }
}