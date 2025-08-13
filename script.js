// script.js

document.addEventListener("DOMContentLoaded", () => {
    // Mobile Navigation
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navbar = document.querySelector('.navbar');

    // Toggle mobile menu
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
    });

    // Close mobile menu when clicking on a link
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
        });
    });

    // Navbar background on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.15)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
        }
    });

    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offsetTop = target.offsetTop - 80; // Account for fixed navbar
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

    // System Selector Elements
    const systemTypeSelect = document.getElementById("systemType");
    const membraneNumberSelect = document.getElementById("membraneNumber");
    const elementsPerHousingInput = document.getElementById("elementsPerHousing");
    const roInputs = document.getElementById("roInputs");
    const minilabInputs = document.getElementById("minilabInputs");
    const tab1Button = document.getElementById("tab1Button");
    const tab2Button = document.getElementById("tab2Button");
    const tab3Button = document.getElementById("tab3Button");
    const nextButton1 = document.getElementById("nextButton1");
    const nextButton2 = document.getElementById("nextButton2");
    const submitButton = document.getElementById("submitButton");
    const tab1 = document.getElementById("tab1");
    const tab2 = document.getElementById("tab2");
    const tab3 = document.getElementById("tab3");

    let formData = {};

    // Event listeners for tab navigation
    tab1Button.addEventListener("click", () => showTab(1));
    tab2Button.addEventListener("click", () => showTab(2));
    tab3Button.addEventListener("click", () => showTab(3));
    systemTypeSelect.addEventListener("change", handleSystemTypeChange);
    nextButton1.addEventListener("click", handleNext1);
    nextButton2.addEventListener("click", handleNext2);
    submitButton.addEventListener("click", handleSubmit);

    // Initialize the membrane number options on page load
    handleSystemTypeChange();

    // Function to handle changes in the system type selection
    function handleSystemTypeChange() {
        const selectedSystemType = systemTypeSelect.value;

        if (selectedSystemType === "QuickLab") {
            roInputs.style.display = "block";
            minilabInputs.style.display = "none";
            membraneNumberSelect.innerHTML = `
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
            `;
            elementsPerHousingInput.value = 1;
            elementsPerHousingInput.disabled = true;
        } else if (selectedSystemType === "MiniLab") {
            roInputs.style.display = "none";
            minilabInputs.style.display = "block";
        } else if (selectedSystemType === "SkidSpec") {
            roInputs.style.display = "block";
            minilabInputs.style.display = "none";
            membraneNumberSelect.innerHTML = `<option value="">Select membrane number</option>`;
            for (let i = 1; i <= 16; i++) {
                membraneNumberSelect.innerHTML += `<option value="${i}">${i}</option>`;
            }
            elementsPerHousingInput.disabled = false;
            elementsPerHousingInput.value = "";
        }
    }

    // Function to show the correct tab content and update tab button colors
    function showTab(tabNumber) {
        // Hide all tabs
        tab1.classList.remove("active");
        tab2.classList.remove("active");
        tab3.classList.remove("active");

        // Remove active class from all buttons
        tab1Button.classList.remove("active");
        tab2Button.classList.remove("active");
        tab3Button.classList.remove("active");

        // Show selected tab and activate button
        if (tabNumber === 1) {
            tab1.classList.add("active");
            tab1Button.classList.add("active");
        } else if (tabNumber === 2) {
            tab2.classList.add("active");
            tab2Button.classList.add("active");
        } else if (tabNumber === 3) {
            tab3.classList.add("active");
            tab3Button.classList.add("active");
        }
    }

    // Capture data from Tab 1 and proceed to Tab 2
    function handleNext1() {
        // Validate required fields
        if (!validateTab1()) {
            return;
        }

        formData.systemType = systemTypeSelect.value;
        formData.waterType = document.getElementById("waterType").value;
        formData.waterHardness = parseFloat(document.getElementById("waterHardness").value);

        if (formData.systemType === "MiniLab") {
            formData.dailyWaterConsumption = parseFloat(document.getElementById("dailyWaterConsumption").value);
            formData.cityPressureRange = document.getElementById("cityPressureRange").value;
        } else {
            formData.membraneNumber = parseInt(membraneNumberSelect.value);
            formData.elementsPerHousing = parseInt(elementsPerHousingInput.value);
            formData.recoveryPercentage = parseFloat(document.getElementById("recoveryPercentage").value);
        }

        showTab(2);
    }

    // Capture data from Tab 2 and proceed to Tab 3
    function handleNext2() {
        // Validate required fields
        if (!validateTab2()) {
            return;
        }

        formData.distributionFlow = parseFloat(document.getElementById("distributionFlow").value);
        formData.loopPressure = parseFloat(document.getElementById("loopPressure").value);
        formData.storageTankSize = parseFloat(document.getElementById("storageTankSize").value);

        showTab(3);
    }

    // Capture data from Tab 3 and display the result
    function handleSubmit() {
        // Validate required fields
        if (!validateTab3()) {
            return;
        }

        formData.roomWidth = parseFloat(document.getElementById("roomWidth").value);
        formData.roomDepth = parseFloat(document.getElementById("roomDepth").value);
        formData.roomHeight = parseFloat(document.getElementById("roomHeight").value);

        const selectedSystemType = determineSystemType(formData);
        const pidFileUrl = `P&ID/${selectedSystemType}/PID_${selectedSystemType}.vsdx`;
        const gaFileUrl = `GA/${selectedSystemType}/GA_${selectedSystemType}.stp`;
        const pidPreviewUrl = `previews/${selectedSystemType}_PID.jpg`;
        const gaPreviewUrl = `previews/${selectedSystemType}_GA.jpg`;

        displayResult(`
            <h4>🎯 Recommended System: ${selectedSystemType}</h4>
            <div class="result-grid">
                <div class="result-item">
                    <h5>📋 P&ID Preview</h5>
                    <img src="${pidPreviewUrl}" alt="P&ID Preview" class="preview-image" onerror="this.style.display='none'">
                    <a href="${pidFileUrl}" download class="download-btn">
                        <i class="fas fa-download"></i> Download P&ID Visio File
                    </a>
                </div>
                <div class="result-item">
                    <h5>🏗️ GA Model Preview</h5>
                    <img src="${gaPreviewUrl}" alt="GA Preview" class="preview-image" onerror="this.style.display='none'">
                    <a href="${gaFileUrl}" download class="download-btn">
                        <i class="fas fa-download"></i> Download GA Model (.stp)
                    </a>
                </div>
            </div>
            <div class="system-summary">
                <h5>📊 System Summary</h5>
                <p><strong>System Type:</strong> ${selectedSystemType}</p>
                <p><strong>Water Type:</strong> ${formData.waterType}</p>
                <p><strong>Water Hardness:</strong> ${formData.waterHardness} PPM</p>
                ${formData.systemType === "MiniLab" ? 
                    `<p><strong>Daily Consumption:</strong> ${formData.dailyWaterConsumption} Gallons</p>
                     <p><strong>City Pressure:</strong> ${formData.cityPressureRange} PSI</p>` : 
                    `<p><strong>Membrane Number:</strong> ${formData.membraneNumber}</p>
                     <p><strong>Elements per Housing:</strong> ${formData.elementsPerHousing}</p>
                     <p><strong>Recovery Percentage:</strong> ${formData.recoveryPercentage}%</p>`
                }
                <p><strong>Distribution Flow:</strong> ${formData.distributionFlow} GPM</p>
                <p><strong>Loop Pressure:</strong> ${formData.loopPressure} PSI</p>
                <p><strong>Storage Tank:</strong> ${formData.storageTankSize} Gallons</p>
                <p><strong>Room Dimensions:</strong> ${formData.roomWidth}' × ${formData.roomDepth}' × ${formData.roomHeight}'</p>
            </div>
        `);

        // Scroll to result
        document.getElementById('result').scrollIntoView({ behavior: 'smooth' });
    }

    // Validation functions
    function validateTab1() {
        const requiredFields = ['systemType', 'waterType', 'waterHardness'];
        let isValid = true;

        requiredFields.forEach(field => {
            const element = document.getElementById(field);
            if (!element.value) {
                showError(element, 'This field is required');
                isValid = false;
            } else {
                clearError(element);
            }
        });

        // Additional validation for RO inputs
        if (systemTypeSelect.value !== 'MiniLab') {
            const roFields = ['membraneNumber', 'elementsPerHousing', 'recoveryPercentage'];
            roFields.forEach(field => {
                const element = document.getElementById(field);
                if (!element.value) {
                    showError(element, 'This field is required');
                    isValid = false;
                } else {
                    clearError(element);
                }
            });
        } else {
            const minilabFields = ['dailyWaterConsumption', 'cityPressureRange'];
            minilabFields.forEach(field => {
                const element = document.getElementById(field);
                if (!element.value) {
                    showError(element, 'This field is required');
                    isValid = false;
                } else {
                    clearError(element);
                }
            });
        }

        return isValid;
    }

    function validateTab2() {
        const requiredFields = ['distributionFlow', 'loopPressure', 'storageTankSize'];
        let isValid = true;

        requiredFields.forEach(field => {
            const element = document.getElementById(field);
            if (!element.value) {
                showError(element, 'This field is required');
                isValid = false;
            } else {
                clearError(element);
            }
        });

        return isValid;
    }

    function validateTab3() {
        const requiredFields = ['roomWidth', 'roomDepth', 'roomHeight'];
        let isValid = true;

        requiredFields.forEach(field => {
            const element = document.getElementById(field);
            if (!element.value) {
                showError(element, 'This field is required');
                isValid = false;
            } else {
                clearError(element);
            }
        });

        return isValid;
    }

    function showError(element, message) {
        clearError(element);
        element.style.borderColor = '#dc3545';
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.color = '#dc3545';
        errorDiv.style.fontSize = '0.875rem';
        errorDiv.style.marginTop = '0.25rem';
        errorDiv.textContent = message;
        element.parentNode.appendChild(errorDiv);
    }

    function clearError(element) {
        element.style.borderColor = '#e1e5e9';
        const errorMessage = element.parentNode.querySelector('.error-message');
        if (errorMessage) {
            errorMessage.remove();
        }
    }

    // Determine the system type based on user inputs
    function determineSystemType(data) {
        if (data.waterHardness > 200 || data.distributionFlow > 50) {
            return "SkidSpec";
        } else if (data.systemType === "MiniLab") {
            return "MiniLab";
        } else if (data.roomWidth < 10 || data.roomDepth < 10 || data.roomHeight < 8) {
            return "QuickLab";
        } else {
            return "SkidSpec";
        }
    }

    // Display the result in the results section
    function displayResult(html) {
        document.getElementById("result").innerHTML = html;
    }

    // Add some CSS for the enhanced result display
    const style = document.createElement('style');
    style.textContent = `
        .result-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 2rem;
            margin: 2rem 0;
        }
        .result-item {
            background: #f8f9fa;
            padding: 1.5rem;
            border-radius: 10px;
            text-align: center;
        }
        .download-btn {
            display: inline-block;
            padding: 0.75rem 1.5rem;
            background: #28a745;
            color: white;
            text-decoration: none;
            border-radius: 6px;
            margin-top: 1rem;
            transition: all 0.3s ease;
        }
        .download-btn:hover {
            background: #218838;
            transform: translateY(-2px);
        }
        .system-summary {
            background: #e3f2fd;
            padding: 1.5rem;
            border-radius: 10px;
            margin-top: 2rem;
        }
        .system-summary p {
            margin: 0.5rem 0;
        }
        .error-message {
            color: #dc3545;
            font-size: 0.875rem;
            margin-top: 0.25rem;
        }
    `;
    document.head.appendChild(style);
});





