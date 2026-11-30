
const API = "https://bys-9pma.onrender.com";

document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("workerForm");
    const submitBtn = document.getElementById("submitBtn");
    const formMessage = document.getElementById("formMessage");

    if (!form || !submitBtn || !formMessage) {
        console.error("Worker Registration Form not found.");
        return;
    }

    const yearElement = document.getElementById("year");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

    let isSubmitting = false;

    // ------------------------------------------
    // AADHAAR INPUT - ONLY 12 DIGITS
    // ------------------------------------------

    const aadhaarInput = form.elements.namedItem("aadhaar");

    if (aadhaarInput) {
        aadhaarInput.addEventListener("input", function () {
            this.value = this.value.replace(/\D/g, "").slice(0, 12);
        });
    }

    // ------------------------------------------
    // MESSAGE
    // ------------------------------------------

    function showMessage(message, type = "") {
        formMessage.textContent = message;
        formMessage.className = type;
        formMessage.style.display = message ? "block" : "none";
    }

    // ------------------------------------------
    // GET FORM VALUE
    // ------------------------------------------

    function getValue(name) {
        const field = form.elements.namedItem(name);

        if (!field) return "";

        if (field.type === "checkbox") {
            return field.checked;
        }

        return String(field.value || "").trim();
    }

    // ------------------------------------------
    // MOBILE NORMALIZATION
    // ------------------------------------------

    function cleanNumber(value) {

        let mobile = String(value || "").replace(/\D/g, "");

        if (mobile.length === 12 && mobile.startsWith("91")) {
            mobile = mobile.slice(2);
        }

        if (mobile.length === 11 && mobile.startsWith("0")) {
            mobile = mobile.slice(1);
        }

        return mobile;
    }

    function validMobile(value) {
        return /^[6-9]\d{9}$/.test(value);
    }

    // ------------------------------------------
    // COLLECT HTML FIELDS
    // ------------------------------------------

    function collectFormFields() {

        const fields = {};

        for (const element of form.elements) {

            if (!element.name || element.disabled) continue;

            if (element.type === "checkbox") {
                fields[element.name] = element.checked;
            }

            else if (element.type === "radio") {
                if (element.checked) {
                    fields[element.name] = element.value;
                }
            }

            else if (
                element.type !== "submit" &&
                element.type !== "button"
            ) {
                fields[element.name] =
                    String(element.value || "").trim();
            }
        }

        return fields;
    }

    // ------------------------------------------
    // BUILD REGISTRATION DATA
    // ------------------------------------------

    function buildRegistrationData() {

        const fields = collectFormFields();

        const formType = String(
            fields.formType || "GENERAL"
        ).trim().toUpperCase();

        const locationMap = {
            GENERAL: "General",
            TATA_PANTNAGAR: "Pantnagar",
            TATA_SANAND: "Sanand",
            TATA_PUNE: "Pune"
        };

        const collegeRaw = getValue("collegeContact").toUpperCase();

        const collegeContact =
            collegeRaw === "N/A"
                ? "N/A"
                : cleanNumber(collegeRaw);

        return {

            // FORM INFORMATION
            formType,
            recruitmentLocation: locationMap[formType] || "General",

            // PERSONAL INFORMATION
            name: getValue("name"),
            fatherName: getValue("fatherName"),
            motherName: getValue("motherName"),
            dob: getValue("dob"),
            gender: getValue("gender"),
            otherGender: getValue("otherGender"),
            maritalStatus: getValue("maritalStatus"),
            otherMaritalStatus: getValue("otherMaritalStatus"),
            category: getValue("category"),
            otherCategory: getValue("otherCategory"),
            nationality: getValue("nationality"),

            // AADHAAR - Sent to server for encryption
            aadhaar: getValue("aadhaar").replace(/\D/g, ""),

            // CONTACT INFORMATION
            mobile: cleanNumber(getValue("mobile")),
            whatsapp: cleanNumber(getValue("whatsapp")),
            alternateMobile: cleanNumber(getValue("alternateMobile")),
            email: getValue("email"),

            // ADDRESS INFORMATION
            country: getValue("country"),
            state: getValue("state"),
            district: getValue("district"),
            city: getValue("city"),
            tehsil: getValue("tehsil"),
            postOffice: getValue("postOffice"),
            pincode: getValue("pincode"),
            address: getValue("address"),

            // EDUCATION INFORMATION
            qualification: getValue("qualification"),
            otherQualification: getValue("otherQualification"),
            course: getValue("course"),
            institute: getValue("institute"),
            collegeName: getValue("collegeName"),
            collegeContact,
            passingYear: getValue("passingYear"),
            percentage: getValue("percentage"),

            // JOB PREFERENCE
            workType: getValue("workType"),
            otherWorkType: getValue("otherWorkType"),
            preferredLocation: getValue("preferredLocation"),

            // ADDITIONAL INFORMATION
            skills: getValue("skills"),
            message: getValue("message"),

            // CONSENT
            consent: Boolean(
                document.getElementById("consent")?.checked
            )
        };
    }

    // ------------------------------------------
    // FORM SUBMISSION
    // ------------------------------------------

    form.addEventListener("submit", async function(event) {

        event.preventDefault();

        if (isSubmitting) return;

        showMessage("");

        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const data = buildRegistrationData();

        // FORM TYPE
        const allowedTypes = [
            "GENERAL",
            "TATA_PANTNAGAR",
            "TATA_SANAND",
            "TATA_PUNE"
        ];

        if (!allowedTypes.includes(data.formType)) {
            showMessage("Invalid Registration Form Type.", "error");
            return;
        }

        // AADHAAR VALIDATION
        if (!/^\d{12}$/.test(data.aadhaar)) {
            showMessage("कृपया सही 12 अंकों का Aadhaar Number दर्ज करें।", "error");
            return;
        }

        // MOBILE VALIDATION
        if (!validMobile(data.mobile)) {
            showMessage("सही 10 अंकों का Mobile Number दर्ज करें।", "error");
            return;
        }

        if (data.whatsapp && !validMobile(data.whatsapp)) {
            showMessage("सही WhatsApp Number दर्ज करें।", "error");
            return;
        }

        if (data.alternateMobile && !validMobile(data.alternateMobile)) {
            showMessage("सही Alternate Mobile Number दर्ज करें।", "error");
            return;
        }

        // COLLEGE VALIDATION
        if (data.formType !== "GENERAL") {

            if (!data.collegeName) {
                showMessage("College / Institute Name भरें।", "error");
                return;
            }

            if (
                data.collegeContact !== "N/A" &&
                !validMobile(data.collegeContact)
            ) {
                showMessage(
                    "College Contact में 10 digit Number या N/A लिखें।",
                    "error"
                );
                return;
            }
        }

        // EMAIL
        if (
            data.email &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)
        ) {
            showMessage("सही Email Address दर्ज करें।", "error");
            return;
        }

        // PINCODE
        if (!/^\d{6}$/.test(data.pincode)) {
            showMessage("सही 6 अंकों का PIN Code दर्ज करें।", "error");
            return;
        }

        // CONSENT
        if (!data.consent) {
            showMessage("कृपया Declaration स्वीकार करें।", "error");
            return;
        }

        // ------------------------------------------
        // SUBMIT TO RENDER API
        // ------------------------------------------

        isSubmitting = true;

        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting...";

        try {

            const response = await fetch(
                `${API}/api/workers/register`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(data)
                }
            );

            let result = {};

            try {
                result = await response.json();
            } catch {
                result = {};
            }

            // DUPLICATE
            if (response.status === 409) {
                showMessage(
                    result.message ||
                    "इस Mobile Number से Registration पहले से मौजूद है।",
                    "error"
                );
                return;
            }

            // SERVER ERROR
            if (!response.ok) {
                showMessage(
                    result.message ||
                    "Registration जमा नहीं हुआ। कृपया दोबारा प्रयास करें।",
                    "error"
                );
                return;
            }

            // SUCCESS
            showMessage(
                "Registration सफलतापूर्वक जमा हो गया! Registration ID: " +
                (result.registrationId || "Generated"),
                "success"
            );

            // RESET FORM
            form.reset();

            form.querySelectorAll("select").forEach(select => {
                select.dispatchEvent(
                    new Event("change", { bubbles: true })
                );
            });

        } catch (error) {

            console.error("Registration Error:", error);

            showMessage(
                "Server से संपर्क नहीं हो पाया। Internet और Server चेक करें।",
                "error"
            );

        } finally {

            isSubmitting = false;

            submitBtn.disabled = false;
            submitBtn.textContent = "Submit Registration";
        }
    });

});
