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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9889729729729729, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "GET JS - manager.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - resident.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET CSS - responsive.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - technician.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - navigation.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET CSS - animations.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - firebase-config.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - mock-data.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET Home Page (index.html)"], "isController": false}, {"data": [0.7713004484304933, 500, 1500, "Load FixMyFlat Static App Assets"], "isController": true}, {"data": [1.0, 500, 1500, "GET CSS - style.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - committee.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - app.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - firebase-service.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - state.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - components.js"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 4402, 0, 0.0, 33.79009541117667, 4, 348, 17.0, 84.0, 104.0, 195.0, 73.82809224318657, 323.8096829140461, 17.979199423480082], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET JS - manager.js", 257, 0, 0.0, 33.412451361867646, 5, 347, 18.0, 80.40000000000003, 101.39999999999998, 238.39999999999787, 4.70842570030962, 35.98724863396112, 1.1403218492937361], "isController": false}, {"data": ["GET JS - resident.js", 277, 0, 0.0, 36.66064981949459, 7, 246, 22.0, 88.0, 103.09999999999997, 197.0, 4.996662878582895, 43.055454558778436, 1.2150088444991614], "isController": false}, {"data": ["GET CSS - responsive.css", 330, 0, 0.0, 32.648484848484834, 4, 247, 14.0, 84.80000000000007, 112.0, 219.17999999999995, 5.679080333172713, 8.428557196298273, 1.4031321526295863], "isController": false}, {"data": ["GET JS - technician.js", 267, 0, 0.0, 33.483146067415724, 6, 333, 16.0, 92.20000000000002, 111.79999999999998, 182.11999999999955, 4.851370012355549, 25.07469187781634, 1.1891541729504325], "isController": false}, {"data": ["GET JS - navigation.js", 227, 0, 0.0, 37.889867841409696, 6, 347, 22.0, 92.0, 105.39999999999998, 294.9999999999998, 4.224513343506905, 29.26465247213124, 1.0355008293166337], "isController": false}, {"data": ["GET CSS - animations.css", 343, 0, 0.0, 33.63265306122449, 4, 204, 15.0, 90.0, 117.40000000000009, 194.12, 5.862947199288925, 6.4112464050988835, 1.4485601966993145], "isController": false}, {"data": ["GET JS - firebase-config.js", 315, 0, 0.0, 28.81587301587301, 4, 198, 12.0, 81.40000000000003, 104.0, 184.3599999999999, 5.467136435427045, 5.7220186208063595, 1.3667841088567612], "isController": false}, {"data": ["GET JS - mock-data.js", 302, 0, 0.0, 24.25496688741721, 5, 278, 13.0, 58.69999999999999, 80.0, 125.7899999999998, 5.3299447591818, 17.601892312393005, 1.3012560447221193], "isController": false}, {"data": ["GET Home Page (index.html)", 378, 0, 0.0, 48.15608465608462, 5, 267, 31.0, 113.40000000000009, 140.05, 229.51999999999975, 6.3489930631372085, 15.214278515880881, 1.4570443064816836], "isController": false}, {"data": ["Load FixMyFlat Static App Assets", 223, 0, 0.0, 515.5336322869955, 209, 1044, 483.0, 726.1999999999999, 843.5999999999997, 1006.1199999999997, 4.098737294833385, 274.14888091720735, 14.916688397173159], "isController": true}, {"data": ["GET CSS - style.css", 361, 0, 0.0, 37.385041551246566, 6, 347, 17.0, 95.0, 115.39999999999986, 230.76, 6.127575788437384, 52.53786570785382, 1.4840222612621787], "isController": false}, {"data": ["GET JS - committee.js", 244, 0, 0.0, 33.27459016393444, 5, 282, 16.0, 82.0, 103.0, 268.15000000000015, 4.505419428698044, 13.232902429510498, 1.0999559152094835], "isController": false}, {"data": ["GET JS - app.js", 209, 0, 0.0, 34.67464114832535, 6, 290, 16.0, 82.0, 104.0, 276.5000000000007, 3.9206858386328247, 9.486049703838145, 0.9342259224867278], "isController": false}, {"data": ["GET JS - firebase-service.js", 310, 0, 0.0, 32.55161290322585, 5, 348, 14.0, 85.0, 103.0, 276.5099999999992, 5.411349869953044, 26.31019990355578, 1.3581219888456368], "isController": false}, {"data": ["GET JS - state.js", 296, 0, 0.0, 27.78040540540539, 6, 165, 16.0, 70.0, 86.14999999999998, 106.59999999999945, 5.25586846123797, 30.96907224932526, 1.2626402748677155], "isController": false}, {"data": ["GET JS - components.js", 286, 0, 0.0, 29.265734265734267, 6, 174, 17.0, 73.60000000000002, 93.59999999999991, 147.89999999999986, 5.130136863441496, 23.98075876361011, 1.2574847194568513], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 4402, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
