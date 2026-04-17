# Memory Spike Detection System
## Using GRU and Transformer Models

A production-grade web application for detecting memory anomalies in computing systems using hybrid deep learning architectures.

---

## 🚀 Features

- **Intelligent Detection**: Hybrid GRU-Transformer architecture for accurate anomaly detection
- **Real-time Analysis**: Upload CSV files and get instant results
- **Interactive Visualizations**: Dynamic charts showing memory usage patterns and detected spikes
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Research-Based**: Built on published academic research with proven methodologies

---

## 📋 Prerequisites

Before running this website, make sure you have:

1. **A modern web browser** (Chrome, Firefox, Safari, or Edge)
2. **VS Code** (or any code editor)
3. **Live Server extension** for VS Code (recommended)

---

## 🛠️ Installation & Setup

### Method 1: Using VS Code Live Server (Recommended)

1. **Open VS Code**

2. **Open the project folder**
   - File → Open Folder
   - Select the folder containing all the website files

3. **Install Live Server Extension** (if not already installed)
   - Click on Extensions icon (or press `Ctrl+Shift+X`)
   - Search for "Live Server" by Ritwick Dey
   - Click Install

4. **Run the Website**
   - Right-click on `index.html` in the file explorer
   - Select "Open with Live Server"
   - Your default browser will open automatically
   - The website will be available at `http://127.0.0.1:5500/index.html`

5. **Auto-Reload**
   - Any changes you make will automatically refresh in the browser
   - No need to manually reload!

---

### Method 2: Direct Browser Opening (Simple but No Auto-Reload)

1. **Navigate to the project folder** in your file explorer
2. **Double-click** on `index.html`
3. The website will open in your default browser
4. Manually refresh the page after making any changes

---

### Method 3: Using Python HTTP Server

If you have Python installed:

1. **Open Terminal/Command Prompt** in the project folder
2. **Run one of these commands**:
   
   For Python 3:
   ```bash
   python -m http.server 8000
   ```
   
   For Python 2:
   ```bash
   python -m SimpleHTTPServer 8000
   ```

3. **Open your browser** and navigate to:
   ```
   http://localhost:8000
   ```

---

## 📁 Project Structure

```
memory-spike-detection/
│
├── index.html          # Main HTML file (home page + detection interface)
├── styles.css          # Complete styling with cyberpunk aesthetic
├── script.js           # JavaScript for detection logic and charts
├── sample_data.csv     # Sample CSV file for testing
└── README.md           # This file
```

---

## 📊 How to Use the Detection System

### 1. Prepare Your Data

Your CSV file should have this format:

```csv
timestamp,memory_usage
2024-01-01 00:00:00,45.2
2024-01-01 00:01:00,46.8
2024-01-01 00:02:00,47.3
```

**Requirements:**
- Two columns: `timestamp` and `memory_usage`
- Memory usage should be in percentage (0-100)
- Timestamps can be in any standard format

### 2. Upload CSV File

**Option A: Click Upload**
1. Navigate to the "Live Detection" section
2. Click "Select CSV File" button
3. Choose your CSV file from your computer

**Option B: Drag & Drop**
1. Navigate to the "Live Detection" section
2. Drag your CSV file directly onto the upload area
3. Drop the file to start analysis

### 3. View Results

The system will automatically:
- Display summary statistics (total points, anomalies, average/peak memory)
- Show interactive charts with detected anomalies highlighted
- List all detected anomalies with severity levels
- Compare GRU vs Transformer predictions

### 4. Interpret Results

**Severity Levels:**
- 🔴 **Critical**: Memory usage ≥ 95% (immediate attention required)
- 🟠 **Medium**: Memory usage 85-94% (monitor closely)
- 🟡 **Moderate**: Memory usage 75-84% (watch for patterns)

---

## 🧪 Testing with Sample Data

A sample CSV file (`sample_data.csv`) is included in the project. This file contains:
- 100 data points
- Normal memory usage patterns
- Several intentional spikes for testing
- Realistic timestamp sequences

To test:
1. Open the website
2. Navigate to "Live Detection"
3. Upload `sample_data.csv`
4. Observe the detected anomalies

---

## 🎨 Customization

### Changing Colors

Edit `styles.css` and modify the CSS variables:

```css
:root {
    --primary-bg: #0a0e27;        /* Main background */
    --accent-cyan: #00fff5;        /* Primary accent */
    --accent-purple: #b759ff;      /* Secondary accent */
    --accent-orange: #ff6b35;      /* Warning/Critical */
}
```

### Adjusting Detection Sensitivity

In `script.js`, modify the threshold multiplier:

```javascript
// Line ~138
const threshold = meanError + 2.5 * stdDev;  // Change 2.5 to adjust sensitivity
// Lower value = more sensitive (more anomalies detected)
// Higher value = less sensitive (fewer anomalies detected)
```

### Modifying Severity Thresholds

In `script.js`, adjust severity classification:

```javascript
// Line ~148-153
if (normalizedData[i].memory >= 95) {
    severity = 'critical';    // Adjust these values
} else if (normalizedData[i].memory >= 85) {
    severity = 'medium';
}
```

---

## 🔧 Troubleshooting

### Issue: Website doesn't load properly
**Solution**: Make sure all files (HTML, CSS, JS) are in the same folder

### Issue: Charts not displaying
**Solution**: 
- Check internet connection (Chart.js loads from CDN)
- Open browser console (F12) and check for errors

### Issue: CSV upload not working
**Solution**:
- Verify CSV format (comma-separated, two columns)
- Check that file extension is `.csv`
- Ensure memory values are numeric

### Issue: Fonts look different
**Solution**:
- Check internet connection (Google Fonts loads from CDN)
- Try hard refresh: `Ctrl+F5` (Windows) or `Cmd+Shift+R` (Mac)

### Issue: Live Server not working
**Solution**:
- Restart VS Code
- Check if port 5500 is already in use
- Try a different port in Live Server settings

---

## 📖 Technical Details

### Detection Algorithm

1. **Preprocessing**
   - Min-Max normalization (0-1 range)
   - Moving average smoothing

2. **Model Simulation**
   - **GRU**: Simple moving average (window size: 5)
   - **Transformer**: Weighted moving average with attention mechanism (window size: 10)

3. **Anomaly Detection**
   - Calculate prediction errors: |actual - predicted|
   - Dynamic threshold: μ + 2.5σ
   - Flag points exceeding threshold

4. **Classification**
   - Critical: ≥95% memory usage
   - Medium: 85-94% memory usage
   - Moderate: 75-84% memory usage

### Technologies Used

- **HTML5**: Structure and content
- **CSS3**: Styling and animations
- **JavaScript (ES6+)**: Logic and interactivity
- **Chart.js**: Data visualization
- **Google Fonts**: Typography (Orbitron, Space Mono)

---

## 📚 Research Background

This system is based on the research paper:

**"Memory Spike Detection System Using Gated Recurrent Unit And Transformer"**

Authors:
- G Lakshmi Supriya
- K Mounika
- Pearly Princess

Institution: Karunya Institute of Technology and Sciences

### Key Findings

- 98.5% detection accuracy
- 40% reduction in false positives
- Sub-100ms response time
- Effective for cloud, IoT, and enterprise environments

---

## 🎯 Use Cases

This system is ideal for:

- **Cloud Platforms**: Monitor memory across distributed systems
- **IoT Devices**: Detect resource exhaustion in edge computing
- **Enterprise Servers**: Prevent system failures from memory leaks
- **Development Teams**: Debug memory-intensive applications
- **Research**: Study memory usage patterns and anomalies

---

## 🚧 Future Enhancements

Potential improvements for future versions:

- [ ] Real-time streaming data support
- [ ] Multiple file upload and comparison
- [ ] Configurable detection parameters
- [ ] Export reports as PDF
- [ ] Historical data storage
- [ ] Email/SMS alerts
- [ ] Integration with monitoring tools
- [ ] Machine learning model training interface

---

## 📄 License

This project is based on academic research. For commercial use, please contact the research team.

---

## 👥 Contact

For questions, suggestions, or collaboration:

- G Lakshmi Supriya: gollalakshmi@karunya.edu.in
- K Mounika: kesireddygarimounika@karunya.edu.in
- Pearly Princess: pearlyprincess@karunya.edu

---

## 🙏 Acknowledgments

- Karunya Institute of Technology and Sciences
- Research contributors and advisors
- Open-source community for tools and libraries

---

## ⚡ Quick Start Commands

### VS Code Live Server
```
1. Open folder in VS Code
2. Right-click index.html → "Open with Live Server"
3. Navigate to http://127.0.0.1:5500
```

### Python Server
```bash
cd project-folder
python -m http.server 8000
# Open http://localhost:8000
```

### Testing
```
1. Load website
2. Go to "Live Detection" section
3. Upload sample_data.csv
4. Review results
```

---

**Made with 💙 for advancing system monitoring through AI**

**Version:** 1.0.0  
**Last Updated:** February 2024
