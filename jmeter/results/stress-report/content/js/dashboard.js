/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9716787989080983, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "GET JS - manager.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - resident.js"], "isController": false}, {"data": [0.9985795454545454, 500, 1500, "GET CSS - responsive.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - technician.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - navigation.js"], "isController": false}, {"data": [0.9986702127659575, 500, 1500, "GET CSS - animations.css"], "isController": false}, {"data": [0.9985207100591716, 500, 1500, "GET JS - mock-data.js"], "isController": false}, {"data": [0.9963325183374083, 500, 1500, "GET Home Page (index.html)"], "isController": false}, {"data": [0.5311284046692607, 500, 1500, "Load FixMyFlat Static App Assets"], "isController": true}, {"data": [1.0, 500, 1500, "GET CSS - style.css"], "isController": false}, {"data": [0.9981684981684982, 500, 1500, "GET JS - committee.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - app.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - state.js"], "isController": false}, {"data": [0.9983870967741936, 500, 1500, "GET JS - components.js"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 4139, 0, 0.0, 61.07223967141817, 8, 776, 40.0, 122.0, 165.0, 323.60000000000036, 69.23951955568938, 368.56185595034964, 17.188287418657367], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET JS - manager.js", 285, 0, 0.0, 59.8, 11, 388, 44.0, 120.40000000000003, 149.09999999999997, 242.09999999999775, 5.1330079426543955, 47.85126349665904, 1.273226579525602], "isController": false}, {"data": ["GET JS - resident.js", 301, 0, 0.0, 58.83388704318937, 10, 396, 40.0, 116.0, 150.79999999999973, 323.7800000000002, 5.340382875290528, 56.684200655793695, 1.3298805011709809], "isController": false}, {"data": ["GET CSS - responsive.css", 352, 0, 0.0, 54.26988636363633, 8, 513, 29.5, 119.69999999999999, 145.1499999999997, 339.45999999999947, 6.045097803499974, 10.077130811107867, 1.528984698346185], "isController": false}, {"data": ["GET JS - technician.js", 292, 0, 0.0, 60.753424657534254, 8, 395, 42.0, 129.0, 175.34999999999997, 309.14, 5.247928685681422, 32.251186737298035, 1.3171071017774663], "isController": false}, {"data": ["GET JS - navigation.js", 257, 0, 0.0, 54.45525291828795, 9, 415, 42.0, 106.80000000000007, 138.39999999999986, 202.1599999999994, 4.705666941316488, 31.106112818136044, 1.1810121132015015], "isController": false}, {"data": ["GET CSS - animations.css", 376, 0, 0.0, 59.70744680851063, 8, 501, 41.0, 115.30000000000001, 158.64999999999975, 303.22000000000025, 6.406652013154083, 7.013532135493874, 1.6204324916083082], "isController": false}, {"data": ["GET JS - mock-data.js", 338, 0, 0.0, 56.55917159763312, 8, 682, 30.0, 114.10000000000002, 152.25000000000006, 402.47000000000037, 5.846739318457014, 23.50115140114167, 1.4616848296142535], "isController": false}, {"data": ["GET Home Page (index.html)", 409, 0, 0.0, 79.57701711491447, 9, 776, 58.0, 165.0, 222.0, 385.2999999999996, 6.846677938296199, 18.487367675184558, 1.611376350712289], "isController": false}, {"data": ["Load FixMyFlat Static App Assets", 257, 0, 0.0, 796.8365758754862, 228, 1905, 738.0, 1133.2000000000003, 1315.8999999999999, 1664.639999999999, 4.645193941365723, 323.9116215703286, 14.913362247180348], "isController": true}, {"data": ["GET CSS - style.css", 389, 0, 0.0, 63.573264781490955, 9, 431, 40.0, 121.0, 177.5, 389.1, 6.580616784801989, 73.54353367702537, 1.632301429042681], "isController": false}, {"data": ["GET JS - committee.js", 273, 0, 0.0, 59.99633699633699, 9, 502, 39.0, 123.19999999999999, 163.20000000000005, 386.3399999999999, 4.963546117343321, 17.88621598925474, 1.2408865293358302], "isController": false}, {"data": ["GET JS - app.js", 237, 0, 0.0, 54.620253164557, 9, 287, 36.0, 113.20000000000002, 163.2, 218.74000000000012, 4.373177842565598, 10.535771228134111, 1.0676703717201166], "isController": false}, {"data": ["GET JS - state.js", 320, 0, 0.0, 61.703125, 10, 397, 40.0, 116.0, 165.95, 337.28000000000065, 5.5901055132415625, 28.54010900705751, 1.3756900286492908], "isController": false}, {"data": ["GET JS - components.js", 310, 0, 0.0, 62.1774193548387, 9, 508, 36.0, 123.0, 164.89999999999998, 344.89, 5.459380448373633, 29.754689728880123, 1.370176538312523], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 4139, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
