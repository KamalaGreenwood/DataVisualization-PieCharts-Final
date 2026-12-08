src="chart-drawer.js"

//setting the margins in a way that is more progomatic than changing individual values
var margin = {top: 10, right: 10, bottom: 10, left: 10},
    width = 300 - margin.left - margin.right,
    height = 300 - margin.top - margin.bottom;

const pieDefault = d3.select("#main")
        .append("svg").attr("height",(height + margin.top + margin.bottom))
                        .attr("width",(width + margin.left + margin.right))
        .append("g").attr("transform", "translate(" + margin.left + "," + margin.top + ")");

//this is the background canvas
pieDefault.append('rect')
    .attr("height", (height + margin.top + margin.bottom))
    .attr("width", (width + margin.left + margin.right))
    .attr("fill", '#f5f5f5');


//here I am loading the data
d3.csv("../tidied_data.csv").then(data => {
    console.log(data); //checking data exists :)
    // Add tics
    // Scale tics by ?
});