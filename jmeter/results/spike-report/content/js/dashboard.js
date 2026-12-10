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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9800350262697023, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "GET JS - manager.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - resident.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET CSS - responsive.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - technician.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - navigation.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET CSS - animations.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - firebase-config.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - mock-data.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET Home Page (index.html)"], "isController": false}, {"data": [0.583941605839416, 500, 1500, "Load FixMyFlat Static App Assets"], "isController": true}, {"data": [1.0, 500, 1500, "GET CSS - style.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - committee.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - app.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - firebase-service.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - state.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - components.js"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 2718, 0, 0.0, 43.240250183958864, 4, 320, 27.0, 103.0, 123.0, 160.0, 60.89801039612834, 268.1459630982255, 14.839365183612655], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET JS - manager.js", 157, 0, 0.0, 50.48407643312101, 7, 176, 34.0, 113.40000000000003, 127.1, 159.17999999999964, 4.029774127310062, 30.80127253914271, 0.9759609214579055], "isController": false}, {"data": ["GET JS - resident.js", 181, 0, 0.0, 54.17127071823205, 6, 181, 30.0, 128.8, 147.8, 177.72000000000003, 4.644955988400442, 40.02595545589858, 1.1294863682731542], "isController": false}, {"data": ["GET CSS - responsive.css", 201, 0, 0.0, 40.726368159204, 5, 142, 30.0, 99.80000000000001, 127.49999999999989, 141.98, 4.691438707870414, 6.963466843373634, 1.1591152276281393], "isController": false}, {"data": ["GET JS - technician.js", 163, 0, 0.0, 43.22085889570551, 6, 206, 27.0, 95.6, 106.79999999999998, 186.15999999999954, 4.183456099376332, 21.623479326540565, 1.0254369931088467], "isController": false}, {"data": ["GET JS - navigation.js", 137, 0, 0.0, 46.50364963503653, 6, 193, 32.0, 106.2, 121.39999999999998, 174.00000000000023, 3.5730120230550555, 24.75224148638604, 0.8758066579949403], "isController": false}, {"data": ["GET CSS - animations.css", 202, 0, 0.0, 33.93564356435641, 4, 160, 17.5, 96.40000000000003, 106.0, 138.94, 4.713349044496814, 5.154883719404065, 1.1645286213454045], "isController": false}, {"data": ["GET JS - firebase-config.js", 200, 0, 0.0, 39.31, 6, 214, 24.0, 88.9, 122.94999999999999, 141.99, 5.1229508196721305, 5.362663894403176, 1.2807377049180328], "isController": false}, {"data": ["GET JS - mock-data.js", 200, 0, 0.0, 48.640000000000036, 6, 176, 33.0, 118.9, 132.89999999999998, 150.98000000000002, 5.131231238935783, 16.946542592426304, 1.2527420016933064], "isController": false}, {"data": ["GET Home Page (index.html)", 205, 0, 0.0, 39.90731707317075, 4, 320, 26.0, 87.80000000000001, 107.19999999999993, 193.31999999999994, 4.636645330558886, 11.111449298000588, 1.0640738795716191], "isController": false}, {"data": ["Load FixMyFlat Static App Assets", 137, 0, 0.0, 649.8905109489049, 358, 908, 678.0, 806.6, 829.9, 901.5400000000001, 3.5109300120447964, 235.31454817598217, 12.823874083826658], "isController": true}, {"data": ["GET CSS - style.css", 204, 0, 0.0, 35.098039215686256, 6, 152, 20.0, 88.0, 106.75, 151.84999999999997, 4.647454151953526, 39.84799930943159, 1.1255553024262444], "isController": false}, {"data": ["GET JS - committee.js", 141, 0, 0.0, 42.91489361702125, 6, 167, 36.0, 84.8, 108.70000000000002, 164.0600000000001, 3.611310316565926, 10.607623770617765, 0.881667557755353], "isController": false}, {"data": ["GET JS - app.js", 136, 0, 0.0, 36.49264705882353, 4, 194, 15.0, 84.6, 125.30000000000001, 192.51999999999998, 3.5536045569752557, 8.598628857359358, 0.84675733584176], "isController": false}, {"data": ["GET JS - firebase-service.js", 200, 0, 0.0, 48.84, 6, 181, 31.0, 108.80000000000001, 133.0, 179.96000000000004, 5.13070470229086, 24.946598583284164, 1.2876866293835458], "isController": false}, {"data": ["GET JS - state.js", 200, 0, 0.0, 41.20500000000001, 7, 144, 22.0, 106.80000000000001, 120.89999999999998, 142.93000000000006, 5.131494547787042, 30.237156229955097, 1.2327613855035278], "isController": false}, {"data": ["GET JS - components.js", 191, 0, 0.0, 49.136125654450275, 6, 216, 30.0, 109.0, 127.99999999999989, 172.75999999999925, 4.900954531458483, 22.910403823578466, 1.2013081908164835], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 2718, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
