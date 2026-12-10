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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9691128657686948, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9963503649635036, 500, 1500, "GET JS - manager.js"], "isController": false}, {"data": [0.9966666666666667, 500, 1500, "GET JS - resident.js"], "isController": false}, {"data": [0.9985549132947977, 500, 1500, "GET CSS - responsive.css"], "isController": false}, {"data": [0.996551724137931, 500, 1500, "GET JS - technician.js"], "isController": false}, {"data": [0.99800796812749, 500, 1500, "GET JS - navigation.js"], "isController": false}, {"data": [0.9986187845303868, 500, 1500, "GET CSS - animations.css"], "isController": false}, {"data": [0.9984894259818731, 500, 1500, "GET JS - mock-data.js"], "isController": false}, {"data": [0.9888059701492538, 500, 1500, "GET Home Page (index.html)"], "isController": false}, {"data": [0.5161290322580645, 500, 1500, "Load FixMyFlat Static App Assets"], "isController": true}, {"data": [0.9986910994764397, 500, 1500, "GET CSS - style.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - committee.js"], "isController": false}, {"data": [0.9935064935064936, 500, 1500, "GET JS - app.js"], "isController": false}, {"data": [0.9968454258675079, 500, 1500, "GET JS - state.js"], "isController": false}, {"data": [0.998371335504886, 500, 1500, "GET JS - components.js"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 4058, 0, 0.0, 69.86594381468706, 8, 956, 38.0, 156.0999999999999, 236.0, 439.40999999999985, 68.0587002096436, 363.0459250524109, 16.89471960167715], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET JS - manager.js", 274, 0, 0.0, 64.61678832116787, 10, 640, 38.0, 138.0, 201.5, 481.75, 4.986260486615348, 46.483244731670034, 1.2368263316409165], "isController": false}, {"data": ["GET JS - resident.js", 300, 0, 0.0, 66.27333333333323, 10, 755, 33.0, 138.0, 201.84999999999997, 472.7800000000002, 5.3580996606536875, 56.87225118324701, 1.3342923959635649], "isController": false}, {"data": ["GET CSS - responsive.css", 346, 0, 0.0, 60.485549132947995, 9, 601, 38.0, 132.60000000000002, 189.09999999999968, 357.30999999999926, 5.979641567149992, 9.968015776489294, 1.5124288729412578], "isController": false}, {"data": ["GET JS - technician.js", 290, 0, 0.0, 68.65862068965518, 10, 555, 37.0, 147.7000000000001, 280.0, 405.8799999999967, 5.21751646216401, 32.07957387283653, 1.3094743464610845], "isController": false}, {"data": ["GET JS - navigation.js", 251, 0, 0.0, 64.2988047808765, 10, 765, 32.0, 145.00000000000006, 201.79999999999984, 433.7999999999999, 4.647545688521858, 30.721910903910604, 1.1664250409669117], "isController": false}, {"data": ["GET CSS - animations.css", 362, 0, 0.0, 66.61049723756913, 8, 671, 40.0, 161.49999999999994, 203.5499999999999, 408.83000000000027, 6.207239493132598, 6.813415224883828, 1.5699951452356864], "isController": false}, {"data": ["GET JS - mock-data.js", 331, 0, 0.0, 65.78549848942596, 9, 751, 38.0, 142.60000000000002, 222.7999999999996, 384.1600000000001, 5.75532062873835, 23.133691120983446, 1.4388301571845876], "isController": false}, {"data": ["GET Home Page (index.html)", 402, 0, 0.0, 103.22885572139297, 9, 956, 56.5, 243.7, 365.7499999999995, 575.7899999999997, 6.743043091735579, 18.207533348289918, 1.5869857276447994], "isController": false}, {"data": ["Load FixMyFlat Static App Assets", 248, 0, 0.0, 900.7499999999998, 322, 2499, 830.0, 1328.8999999999999, 1482.3999999999996, 2199.4299999999994, 4.495522604502773, 313.6535142229816, 14.443020553873763], "isController": true}, {"data": ["GET CSS - style.css", 382, 0, 0.0, 70.39790575916221, 11, 526, 40.0, 163.39999999999998, 228.94999999999908, 437.4800000000007, 6.500799836629114, 72.67056223622409, 1.6125030844763624], "isController": false}, {"data": ["GET JS - committee.js", 265, 0, 0.0, 66.75471698113203, 10, 498, 35.0, 173.40000000000003, 230.49999999999972, 446.67999999999995, 4.86676094102955, 17.551707182834107, 1.2166902352573874], "isController": false}, {"data": ["GET JS - app.js", 231, 0, 0.0, 63.71428571428575, 8, 651, 28.0, 124.80000000000001, 203.39999999999986, 644.72, 4.316143497757848, 10.411010194786995, 1.053745971132287], "isController": false}, {"data": ["GET JS - state.js", 317, 0, 0.0, 66.04416403785494, 10, 765, 37.0, 139.19999999999993, 204.99999999999966, 388.0199999999999, 5.572058849378636, 28.447972328663585, 1.3712488574642738], "isController": false}, {"data": ["GET JS - components.js", 307, 0, 0.0, 69.47557003257334, 8, 655, 38.0, 167.2, 235.19999999999976, 392.0800000000004, 5.4333398226642835, 29.62868122046617, 1.3636409515866414], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 4058, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
