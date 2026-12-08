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
 * Creates ticks around the pie chart for the given percentage, alignment, and direction.
 * @param {number} percentage Fraction assigned to the highlighted slice, from 0 to 1.
 * @returns A D3 selection containing the generated SVG path elements.
 */
function generateTicks(percentage) {
    //here I am loading the data
    d3.csv("./tidied_data.csv").then(data => {
        //console.log(data); //checking data exists :)
        
        //here I am making an array of {answer: count} for the given percentage
        let answers = {};
        for (const line of data) {
            if (line["Actual"] === (percentage * 100).toString()) {
                answers[line["Answer"]] = (answers[line["Answer"]] || 0) + 1;
            }
        }
        
        //here I test that the array functions correctly
        //for (const [answer, count] of Object.entries(answers)) {
        //    console.log(`${percentage * 100}%: ${answer}: ${count}`);
        //}
        
        // set the dimensions and margins of the graph
        var margin = {top: 30, right: 30, bottom: 70, left: 60},
            width = 460 - margin.left - margin.right,
            height = 400 - margin.top - margin.bottom;

        // append the svg object to the body of the page
        var svg = d3.select("#main")
        .append("svg")
            .attr("width", width + margin.left + margin.right)
            .attr("height", height + margin.top + margin.bottom)
        .append("g")
            .attr("transform",
                "translate(" + margin.left + "," + margin.top + ")");

        // X axis
        var x = d3.scaleBand()
        .range([ 0, width ])
        .domain(Object.keys(answers))
        .padding(0.2);
        svg.append("g")
        .attr("transform", "translate(0," + height + ")")
        .call(d3.axisBottom(x))
        .selectAll("text")
            .attr("transform", "translate(-10,0)rotate(-45)")
            .style("text-anchor", "end");

        // Add Y axis
        var y = d3.scaleLinear()
        .domain([0, d3.max(Object.values(answers))])
        .range([ height, 0]);
        svg.append("g")
        .call(d3.axisLeft(y));

        // Bars
        svg.selectAll("mybar")
        .data(Object.entries(answers))
        .enter()
        .append("rect")
            .attr("x", function(d) { return x(d[0]); })
            .attr("y", function(d) { return y(d[1]); })
            .attr("width", x.bandwidth())
            .attr("height", function(d) { return height - y(d[1]); })
            .attr("fill", "#69b3a2")
    })
    .catch(error => console.error("Could not load tidied_data.csv:", error));
}

/**
 * Creates ticks around the pie chart for the given percentage, alignment, and direction.
 * @param {number} percentage Fraction assigned to the highlighted slice, from 0 to 1.
 * @param {number} alignmentDegrees Starting angle in degrees (0 is top, 90 is right).
 * @param {boolean} clockwise Whether the chart sweeps clockwise from the start angle.
 * @returns A D3 selection containing the generated SVG path elements.
 */
function generateTicksAligned(percentage, alignmentDegrees, clockwise) {}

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
function generateAllAlignments() {
    for (const p of percentages) {
        // Top alignment, clockwise.
        generatePiePaths(p, 0, true);
        generateTicksAligned(p, 0, true);

        // Top alignment, counterclockwise.
        generatePiePaths(p, 0, false);
        generateTicksAligned(p, 0, false);

        //Right alignment, clockwise.
        generatePiePaths(p, 0, true);
        generateTicksAligned(p, 0, true);

        //Two random alignments, clockwise.
        for (let i = 1; i <= 2; i++) {
            const quadrant = Math.floor(Math.random() * 4);
            const offsetDegrees = Math.floor(Math.random() * (90 - 2 * randAlignmentMinDegreesFromCardinal)) + randAlignmentMinDegreesFromCardinal;
            const alignmentDegrees = quadrant * 90 + offsetDegrees;
            generatePiePaths(p, alignmentDegrees, true);
            generateTicksAligned(p, alignmentDegrees, true);
        }
    }
}

// Generate pie charts of only top alignment for each percentage.
for (const p of percentages) {
    generatePiePaths(p, 0, true);
    generateTicks(p);
}