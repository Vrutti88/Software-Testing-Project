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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9579624134520277, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9571428571428572, 500, 1500, "GET JS - manager.js"], "isController": false}, {"data": [0.9931506849315068, 500, 1500, "GET JS - resident.js"], "isController": false}, {"data": [0.9733333333333334, 500, 1500, "GET CSS - responsive.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - technician.js"], "isController": false}, {"data": [0.9850746268656716, 500, 1500, "GET JS - navigation.js"], "isController": false}, {"data": [0.9933333333333333, 500, 1500, "GET CSS - animations.css"], "isController": false}, {"data": [0.9864864864864865, 500, 1500, "GET JS - mock-data.js"], "isController": false}, {"data": [0.9935064935064936, 500, 1500, "GET Home Page (index.html)"], "isController": false}, {"data": [0.5746268656716418, 500, 1500, "Load FixMyFlat Static App Assets"], "isController": true}, {"data": [0.993421052631579, 500, 1500, "GET CSS - style.css"], "isController": false}, {"data": [0.9928571428571429, 500, 1500, "GET JS - committee.js"], "isController": false}, {"data": [0.9776119402985075, 500, 1500, "GET JS - app.js"], "isController": false}, {"data": [0.9797297297297297, 500, 1500, "GET JS - state.js"], "isController": false}, {"data": [0.9797297297297297, 500, 1500, "GET JS - components.js"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 944, 0, 0.0, 81.64300847457626, 8, 2521, 25.0, 135.5, 227.5, 1398.0499999999986, 15.893593736846537, 85.37199969483963, 3.9478313883744423], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET JS - manager.js", 70, 0, 0.0, 126.91428571428575, 10, 2389, 27.0, 167.29999999999993, 566.25, 2389.0, 1.3133208255159474, 12.243125586303941, 0.325765126641651], "isController": false}, {"data": ["GET JS - resident.js", 73, 0, 0.0, 71.15068493150682, 11, 541, 42.0, 192.6000000000003, 223.7, 541.0, 1.3262358519702777, 14.077009252993115, 0.33026381079337974], "isController": false}, {"data": ["GET CSS - responsive.css", 75, 0, 0.0, 98.69333333333327, 8, 2521, 16.0, 99.20000000000002, 138.0000000000001, 2521.0, 1.3193540442599303, 2.1993528843278334, 0.3337038061165254], "isController": false}, {"data": ["GET JS - technician.js", 72, 0, 0.0, 55.77777777777778, 11, 269, 29.0, 127.30000000000003, 212.49999999999972, 269.0, 1.323140252866804, 8.13524514848574, 0.33207719236989125], "isController": false}, {"data": ["GET JS - navigation.js", 67, 0, 0.0, 73.02985074626868, 11, 892, 24.0, 134.4, 282.9999999999999, 892.0, 1.3042377995367036, 8.62147037603901, 0.32733311961028594], "isController": false}, {"data": ["GET CSS - animations.css", 75, 0, 0.0, 54.38666666666667, 8, 571, 21.0, 144.00000000000017, 190.40000000000003, 571.0, 1.3189132155104195, 1.4477133342126087, 0.3335923074386705], "isController": false}, {"data": ["GET JS - mock-data.js", 74, 0, 0.0, 80.43243243243245, 10, 2521, 19.5, 144.0, 225.5, 2521.0, 1.3315100043184107, 5.352046072045487, 0.3328775010796027], "isController": false}, {"data": ["GET Home Page (index.html)", 77, 0, 0.0, 77.06493506493509, 9, 892, 40.0, 189.20000000000002, 244.09999999999914, 892.0, 1.2964054213317617, 3.500547841779611, 0.305111041543901], "isController": false}, {"data": ["Load FixMyFlat Static App Assets", 67, 0, 0.0, 1098.0298507462687, 254, 4328, 646.0, 3731.600000000001, 4250.0, 4328.0, 1.2685309654088646, 88.71540679374066, 4.0967108423897605], "isController": true}, {"data": ["GET CSS - style.css", 76, 0, 0.0, 63.65789473684212, 11, 1412, 19.5, 130.89999999999998, 231.8499999999995, 1412.0, 1.2996562751167127, 14.528481817637704, 0.32237567761684083], "isController": false}, {"data": ["GET JS - committee.js", 70, 0, 0.0, 64.64285714285715, 10, 561, 24.5, 139.69999999999996, 281.45000000000005, 561.0, 1.3135179764317346, 4.737130748986715, 0.32837949410793366], "isController": false}, {"data": ["GET JS - app.js", 67, 0, 0.0, 81.67164179104482, 9, 1381, 22.0, 156.20000000000005, 466.3999999999987, 1381.0, 1.2984747766429583, 3.132063181941511, 0.3170104435163472], "isController": false}, {"data": ["GET JS - state.js", 74, 0, 0.0, 101.972972972973, 10, 2370, 40.0, 143.5, 257.75, 2370.0, 1.330935251798561, 6.795048336330935, 0.32753484712230213], "isController": false}, {"data": ["GET JS - components.js", 74, 0, 0.0, 112.64864864864866, 11, 2507, 27.0, 182.5, 346.5, 2507.0, 1.3319893440852473, 7.263504391964864, 0.3342981068651451], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 944, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
