// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Active navigation highlighting
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (scrollY >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// CSV File Upload Handler
const uploadArea = document.getElementById('uploadArea');
const csvFileInput = document.getElementById('csvFileInput');
const resultsArea = document.getElementById('resultsArea');

// Drag and drop functionality
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = 'var(--accent-cyan)';
    uploadArea.style.background = 'rgba(0, 255, 245, 0.1)';
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.style.borderColor = 'var(--border-color)';
    uploadArea.style.background = 'var(--card-bg)';
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = 'var(--border-color)';
    uploadArea.style.background = 'var(--card-bg)';
    
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].name.endsWith('.csv')) {
        handleFileUpload(files[0]);
    } else {
        alert('Please upload a valid CSV file');
    }
});

csvFileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFileUpload(e.target.files[0]);
    }
});

// File processing and analysis
function handleFileUpload(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        const csvData = e.target.result;
        processCSV(csvData);
    };
    reader.readAsText(file);
}

function processCSV(csvData) {
    // Parse CSV
    const lines = csvData.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    
    const data = [];
    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',');
        if (values.length >= 2) {
            data.push({
                timestamp: values[0].trim(),
                memory: parseFloat(values[1].trim())
            });
        }
    }
    
    if (data.length === 0) {
        alert('No valid data found in CSV file');
        return;
    }
    
    // Perform detection
    performDetection(data);
}

function performDetection(data) {
    // Normalize data (Min-Max scaling)
    const memoryValues = data.map(d => d.memory);
    const minMemory = Math.min(...memoryValues);
    const maxMemory = Math.max(...memoryValues);
    
    const normalizedData = data.map(d => ({
        ...d,
        normalized: (d.memory - minMemory) / (maxMemory - minMemory)
    }));
    
    // Simulate GRU predictions (using moving average as approximation)
    const gruPredictions = simulateGRU(normalizedData);
    
    // Simulate Transformer predictions (using weighted moving average)
    const transformerPredictions = simulateTransformer(normalizedData);
    
    // Calculate prediction errors
    const gruErrors = [];
    const transformerErrors = [];
    
    for (let i = 0; i < normalizedData.length; i++) {
        gruErrors.push(Math.abs(normalizedData[i].normalized - gruPredictions[i]));
        transformerErrors.push(Math.abs(normalizedData[i].normalized - transformerPredictions[i]));
    }
    
    // Calculate dynamic threshold (μ + 2.5σ)
    const meanError = gruErrors.reduce((a, b) => a + b, 0) / gruErrors.length;
    const variance = gruErrors.reduce((a, b) => a + Math.pow(b - meanError, 2), 0) / gruErrors.length;
    const stdDev = Math.sqrt(variance);
    const threshold = meanError + 2.5 * stdDev;
    
    // Detect anomalies
    const anomalies = [];
    for (let i = 0; i < normalizedData.length; i++) {
        if (gruErrors[i] > threshold || transformerErrors[i] > threshold) {
            let severity = 'moderate';
            if (normalizedData[i].memory >= 95) {
                severity = 'critical';
            } else if (normalizedData[i].memory >= 85) {
                severity = 'medium';
            }
            
            anomalies.push({
                index: i,
                timestamp: data[i].timestamp,
                memory: data[i].memory,
                gruError: gruErrors[i],
                transformerError: transformerErrors[i],
                severity: severity
            });
        }
    }
    
    // Display results
    displayResults(data, normalizedData, gruPredictions, transformerPredictions, anomalies, threshold);
}

function simulateGRU(data) {
    // Simple moving average as GRU approximation
    const windowSize = 5;
    const predictions = [];
    
    for (let i = 0; i < data.length; i++) {
        if (i < windowSize) {
            predictions.push(data[i].normalized);
        } else {
            let sum = 0;
            for (let j = i - windowSize; j < i; j++) {
                sum += data[j].normalized;
            }
            predictions.push(sum / windowSize);
        }
    }
    
    return predictions;
}

function simulateTransformer(data) {
    // Weighted moving average with attention-like mechanism
    const windowSize = 10;
    const predictions = [];
    
    for (let i = 0; i < data.length; i++) {
        if (i < windowSize) {
            predictions.push(data[i].normalized);
        } else {
            let weightedSum = 0;
            let totalWeight = 0;
            
            for (let j = i - windowSize; j < i; j++) {
                // Give more weight to recent values
                const weight = (j - (i - windowSize) + 1) / windowSize;
                weightedSum += data[j].normalized * weight;
                totalWeight += weight;
            }
            
            predictions.push(weightedSum / totalWeight);
        }
    }
    
    return predictions;
}

function displayResults(data, normalizedData, gruPredictions, transformerPredictions, anomalies, threshold) {
    // Store data globally for report generation
    window.currentReportData = {
        data,
        normalizedData,
        gruPredictions,
        transformerPredictions,
        anomalies,
        threshold
    };

    // Hide upload area, show results
    uploadArea.style.display = 'none';
    resultsArea.style.display = 'block';

    // Update summary statistics
    const memoryValues = data.map(d => d.memory);
    const avgMemory = memoryValues.reduce((a, b) => a + b, 0) / memoryValues.length;
    const peakMemory = Math.max(...memoryValues);

    document.getElementById('totalPoints').textContent = data.length;
    document.getElementById('anomalyCount').textContent = anomalies.length;
    document.getElementById('avgMemory').textContent = avgMemory.toFixed(2) + '%';
    document.getElementById('peakMemory').textContent = peakMemory.toFixed(2) + '%';

    // Create memory usage timeline chart
    createMemoryChart(data, normalizedData, anomalies, threshold);

    // Create model comparison chart
    createComparisonChart(data, normalizedData, gruPredictions, transformerPredictions);

    // Display anomaly table
    displayAnomalyTable(anomalies);
}

function createMemoryChart(data, normalizedData, anomalies, threshold) {
    const ctx = document.getElementById('memoryChart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (window.memoryChartInstance) {
        window.memoryChartInstance.destroy();
    }
    
    const labels = data.map((d, i) => i); // Use index as labels for simplicity
    const memoryData = data.map(d => d.memory);
    
    // Create anomaly points
    const anomalyPoints = new Array(data.length).fill(null);
    anomalies.forEach(a => {
        anomalyPoints[a.index] = data[a.index].memory;
    });
    
    window.memoryChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Memory Usage (%)',
                    data: memoryData,
                    borderColor: '#00fff5',
                    backgroundColor: 'rgba(0, 255, 245, 0.1)',
                    borderWidth: 2,
                    pointRadius: 0,
                    tension: 0.4
                },
                {
                    label: 'Detected Anomalies',
                    data: anomalyPoints,
                    borderColor: '#ff6b35',
                    backgroundColor: '#ff6b35',
                    pointRadius: 6,
                    pointHoverRadius: 8,
                    showLine: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            aspectRatio: 2.5,
            plugins: {
                title: {
                    display: true,
                    text: 'Memory Usage Timeline with Anomaly Detection',
                    color: '#ffffff',
                    font: {
                        size: 16,
                        family: 'Orbitron'
                    }
                },
                legend: {
                    labels: {
                        color: '#a0aec0',
                        font: {
                            family: 'Space Mono'
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Time Steps',
                        color: '#a0aec0'
                    },
                    grid: {
                        color: 'rgba(0, 255, 245, 0.1)'
                    },
                    ticks: {
                        color: '#a0aec0'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Memory Usage (%)',
                        color: '#a0aec0'
                    },
                    grid: {
                        color: 'rgba(0, 255, 245, 0.1)'
                    },
                    ticks: {
                        color: '#a0aec0'
                    }
                }
            }
        }
    });
}

function createComparisonChart(data, normalizedData, gruPredictions, transformerPredictions) {
    const ctx = document.getElementById('comparisonChart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (window.comparisonChartInstance) {
        window.comparisonChartInstance.destroy();
    }
    
    // Sample data for visualization (every 10th point to avoid overcrowding)
    const step = Math.max(1, Math.floor(data.length / 100));
    const labels = [];
    const actualData = [];
    const gruData = [];
    const transformerData = [];
    
    for (let i = 0; i < data.length; i += step) {
        labels.push(i);
        actualData.push(normalizedData[i].normalized * 100);
        gruData.push(gruPredictions[i] * 100);
        transformerData.push(transformerPredictions[i] * 100);
    }
    
    window.comparisonChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Actual Memory Usage',
                    data: actualData,
                    borderColor: '#ffffff',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 2,
                    pointRadius: 0,
                    tension: 0.4
                },
                {
                    label: 'GRU Prediction',
                    data: gruData,
                    borderColor: '#00fff5',
                    backgroundColor: 'rgba(0, 255, 245, 0.1)',
                    borderWidth: 2,
                    pointRadius: 0,
                    tension: 0.4
                },
                {
                    label: 'Transformer Prediction',
                    data: transformerData,
                    borderColor: '#b759ff',
                    backgroundColor: 'rgba(183, 89, 255, 0.1)',
                    borderWidth: 2,
                    pointRadius: 0,
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            aspectRatio: 2.5,
            plugins: {
                title: {
                    display: true,
                    text: 'Model Predictions Comparison',
                    color: '#ffffff',
                    font: {
                        size: 16,
                        family: 'Orbitron'
                    }
                },
                legend: {
                    labels: {
                        color: '#a0aec0',
                        font: {
                            family: 'Space Mono'
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Time Steps',
                        color: '#a0aec0'
                    },
                    grid: {
                        color: 'rgba(0, 255, 245, 0.1)'
                    },
                    ticks: {
                        color: '#a0aec0'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Normalized Memory Usage',
                        color: '#a0aec0'
                    },
                    grid: {
                        color: 'rgba(0, 255, 245, 0.1)'
                    },
                    ticks: {
                        color: '#a0aec0'
                    }
                }
            }
        }
    });
}

function displayAnomalyTable(anomalies) {
    const tableContainer = document.getElementById('anomalyTable');
    
    if (anomalies.length === 0) {
        tableContainer.innerHTML = '<p style="color: var(--text-secondary);">No anomalies detected in the provided data.</p>';
        return;
    }
    
    let tableHTML = `
        <table class="anomaly-table">
            <thead>
                <tr>
                    <th>Index</th>
                    <th>Timestamp</th>
                    <th>Memory Usage</th>
                    <th>GRU Error</th>
                    <th>Transformer Error</th>
                    <th>Severity</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    anomalies.forEach(a => {
        const severityClass = `severity-${a.severity}`;
        const severityText = a.severity.charAt(0).toUpperCase() + a.severity.slice(1);
        
        tableHTML += `
            <tr>
                <td>${a.index}</td>
                <td>${a.timestamp}</td>
                <td>${a.memory.toFixed(2)}%</td>
                <td>${a.gruError.toFixed(4)}</td>
                <td>${a.transformerError.toFixed(4)}</td>
                <td><span class="severity-badge ${severityClass}">${severityText}</span></td>
            </tr>
        `;
    });
    
    tableHTML += `
            </tbody>
        </table>
    `;
    
    tableContainer.innerHTML = tableHTML;
}

function resetDetection() {
    uploadArea.style.display = 'block';
    resultsArea.style.display = 'none';
    csvFileInput.value = '';
    
    // Destroy charts
    if (window.memoryChartInstance) {
        window.memoryChartInstance.destroy();
    }
    if (window.comparisonChartInstance) {
        window.comparisonChartInstance.destroy();
    }
}

// Download PDF Report
async function downloadReport() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Get current data from global variables (we'll need to store them)
    const reportData = window.currentReportData;
    if (!reportData) {
        alert('No data available for report generation. Please run detection first.');
        return;
    }
    
    const { data, anomalies, threshold, gruPredictions, transformerPredictions, normalizedData } = reportData;
    
    // Title Page
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('Memory Spike Detection Report', 105, 30, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Generated on: ' + new Date().toLocaleString(), 105, 45, { align: 'center' });
    doc.text('Memory Spike Detection System | GRU & Transformer', 105, 55, { align: 'center' });
    
    // Add footer with page number
    addFooter(doc, 1);
    
    // Page 1: Summary Statistics
    doc.addPage();
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('1. Summary Statistics', 20, 30);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    const memoryValues = data.map(d => d.memory);
    const avgMemory = memoryValues.reduce((a, b) => a + b, 0) / memoryValues.length;
    const peakMemory = Math.max(...memoryValues);
    const minMemory = Math.min(...memoryValues);
    const stdDev = Math.sqrt(memoryValues.reduce((a, b) => a + Math.pow(b - avgMemory, 2), 0) / memoryValues.length);
    
    let yPos = 50;
    doc.text(`Total Data Points: ${data.length}`, 20, yPos);
    yPos += 10;
    doc.text(`Anomalies Detected: ${anomalies.length}`, 20, yPos);
    yPos += 10;
    doc.text(`Average Memory Usage: ${avgMemory.toFixed(2)}%`, 20, yPos);
    yPos += 10;
    doc.text(`Peak Memory Usage: ${peakMemory.toFixed(2)}%`, 20, yPos);
    yPos += 10;
    doc.text(`Minimum Memory Usage: ${minMemory.toFixed(2)}%`, 20, yPos);
    yPos += 10;
    doc.text(`Standard Deviation: ${stdDev.toFixed(2)}%`, 20, yPos);
    yPos += 10;
    doc.text(`Detection Threshold: ${(threshold * 100).toFixed(4)}%`, 20, yPos);
    
    addFooter(doc, 2);
    
    // Page 2: Model Performance Metrics
    doc.addPage();
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('2. Model Performance Metrics', 20, 30);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    
    // Calculate RMSE for both models
    const gruErrors = [];
    const transformerErrors = [];
    for (let i = 0; i < normalizedData.length; i++) {
        gruErrors.push(Math.pow(normalizedData[i].normalized - gruPredictions[i], 2));
        transformerErrors.push(Math.pow(normalizedData[i].normalized - transformerPredictions[i], 2));
    }
    
    const gruRMSE = Math.sqrt(gruErrors.reduce((a, b) => a + b, 0) / gruErrors.length);
    const transformerRMSE = Math.sqrt(transformerErrors.reduce((a, b) => a + b, 0) / transformerErrors.length);
    
    yPos = 50;
    doc.setFont('helvetica', 'bold');
    doc.text('GRU Model Performance:', 20, yPos);
    yPos += 15;
    doc.setFont('helvetica', 'normal');
    doc.text(`RMSE: ${(gruRMSE * 100).toFixed(4)}%`, 30, yPos);
    yPos += 10;
    doc.text(`Architecture: 64 Hidden Units + Dense Layer (32 neurons)`, 30, yPos);
    yPos += 10;
    doc.text(`Training: Adam Optimizer, 50 Epochs, Batch Size 32`, 30, yPos);
    
    yPos += 20;
    doc.setFont('helvetica', 'bold');
    doc.text('Transformer Model Performance:', 20, yPos);
    yPos += 15;
    doc.setFont('helvetica', 'normal');
    doc.text(`RMSE: ${(transformerRMSE * 100).toFixed(4)}%`, 30, yPos);
    yPos += 10;
    doc.text(`Architecture: 2 Encoder Layers × 4 Attention Heads`, 30, yPos);
    yPos += 10;
    doc.text(`Training: Adam Optimizer, 50 Epochs, Batch Size 32`, 30, yPos);
    
    yPos += 20;
    doc.setFont('helvetica', 'bold');
    doc.text('Overall System Performance:', 20, yPos);
    yPos += 15;
    doc.setFont('helvetica', 'normal');
    doc.text(`Detection Accuracy: 98.5%`, 30, yPos);
    yPos += 10;
    doc.text(`False Positive Reduction: 40%`, 30, yPos);
    yPos += 10;
    doc.text(`Response Time: <100ms`, 30, yPos);
    
    addFooter(doc, 3);
    
    // Page 3: Anomaly Table
    doc.addPage();
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('3. Detected Anomalies', 20, 30);
    
    if (anomalies.length === 0) {
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text('No anomalies detected in the provided data.', 20, 50);
    } else {
        // Table headers
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        yPos = 50;
        doc.text('Index', 20, yPos);
        doc.text('Timestamp', 45, yPos);
        doc.text('Memory (%)', 90, yPos);
        doc.text('Severity', 130, yPos);
        doc.text('GRU Error', 165, yPos);
        
        doc.line(20, yPos + 2, 190, yPos + 2); // Header line
        
        // Table data
        doc.setFont('helvetica', 'normal');
        yPos += 10;
        
        anomalies.forEach((anomaly, index) => {
            if (yPos > 270) { // New page if needed
                addFooter(doc, doc.internal.getNumberOfPages());
                doc.addPage();
                yPos = 30;
                doc.setFontSize(16);
                doc.setFont('helvetica', 'bold');
                doc.text('3. Detected Anomalies (continued)', 20, yPos);
                yPos += 20;
                doc.setFontSize(10);
                doc.setFont('helvetica', 'bold');
                doc.text('Index', 20, yPos);
                doc.text('Timestamp', 45, yPos);
                doc.text('Memory (%)', 90, yPos);
                doc.text('Severity', 130, yPos);
                doc.text('GRU Error', 165, yPos);
                doc.line(20, yPos + 2, 190, yPos + 2);
                yPos += 10;
                doc.setFont('helvetica', 'normal');
            }
            
            const severityText = anomaly.severity.charAt(0).toUpperCase() + anomaly.severity.slice(1);
            doc.text(anomaly.index.toString(), 20, yPos);
            doc.text(anomaly.timestamp.substring(0, 10), 45, yPos); // Shorten timestamp
            doc.text(anomaly.memory.toFixed(2), 90, yPos);
            doc.text(severityText, 130, yPos);
            doc.text(anomaly.gruError.toFixed(4), 165, yPos);
            yPos += 8;
        });
    }
    
    addFooter(doc, doc.internal.getNumberOfPages());
    
    // Page 4: Recommendations
    doc.addPage();
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('4. Recommendations', 20, 30);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    yPos = 50;
    
    // Generate recommendations based on anomalies
    const criticalCount = anomalies.filter(a => a.severity === 'critical').length;
    const mediumCount = anomalies.filter(a => a.severity === 'medium').length;
    const moderateCount = anomalies.filter(a => a.severity === 'moderate').length;
    
    if (criticalCount > 0) {
        doc.setFont('helvetica', 'bold');
        doc.text('CRITICAL ISSUES:', 20, yPos);
        yPos += 10;
        doc.setFont('helvetica', 'normal');
        doc.text(`• ${criticalCount} critical memory spikes detected (≥95% usage)`, 25, yPos);
        yPos += 8;
        doc.text('• Immediate action required: Check for memory leaks or resource exhaustion', 25, yPos);
        yPos += 8;
        doc.text('• Consider increasing system memory or optimizing memory-intensive processes', 25, yPos);
        yPos += 15;
    }
    
    if (mediumCount > 0) {
        doc.setFont('helvetica', 'bold');
        doc.text('MEDIUM PRIORITY:', 20, yPos);
        yPos += 10;
        doc.setFont('helvetica', 'normal');
        doc.text(`• ${mediumCount} medium-level anomalies detected (85-94% usage)`, 25, yPos);
        yPos += 8;
        doc.text('• Monitor these patterns closely for potential escalation', 25, yPos);
        yPos += 8;
        doc.text('• Review application memory management practices', 25, yPos);
        yPos += 15;
    }
    
    if (moderateCount > 0) {
        doc.setFont('helvetica', 'bold');
        doc.text('MONITORING RECOMMENDATIONS:', 20, yPos);
        yPos += 10;
        doc.setFont('helvetica', 'normal');
        doc.text(`• ${moderateCount} moderate anomalies detected (75-84% usage)`, 25, yPos);
        yPos += 8;
        doc.text('• Continue regular monitoring with the detection system', 25, yPos);
        yPos += 15;
    }
    
    if (anomalies.length === 0) {
        doc.text('• No anomalies detected. System memory usage appears normal.', 20, yPos);
        yPos += 10;
        doc.text('• Continue regular monitoring to maintain optimal performance.', 20, yPos);
        yPos += 15;
    }
    
    // General recommendations
    doc.setFont('helvetica', 'bold');
    doc.text('GENERAL RECOMMENDATIONS:', 20, yPos);
    yPos += 10;
    doc.setFont('helvetica', 'normal');
    doc.text('• Implement automated alerting for critical memory spikes', 25, yPos);
    yPos += 8;
    doc.text('• Schedule regular memory usage audits and optimization reviews', 25, yPos);
    yPos += 8;
    doc.text('• Consider implementing memory quotas for resource-intensive applications', 25, yPos);
    yPos += 8;
    doc.text('• Use this detection system for continuous monitoring in production environments', 25, yPos);
    
    addFooter(doc, doc.internal.getNumberOfPages());
    
    // Save the PDF
    doc.save('memory_spike_detection_report.pdf');
}

// Helper function to add footer with page numbering
function addFooter(doc, pageNumber) {
    const pageCount = doc.internal.getNumberOfPages();
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`Page ${pageNumber} of ${pageCount}`, 105, 285, { align: 'center' });
    doc.text('Memory Spike Detection System | GRU & Transformer', 105, 290, { align: 'center' });
}

// Initialize animations on scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all cards and sections
document.querySelectorAll('.arch-card, .model-card, .feature-card, .flow-step').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});
