# StressCheck Live Demo Walkthrough

**Estimated duration:** 4–5 minutes

## 1. Introduction

Good day. This is **StressCheck**, a responsive educational web application
that estimates whether a university student's stress level is Low, Moderate,
or High.

The application uses 12 inputs related to academics, daily habits, and
wellbeing. It was developed as a CS 105 Machine Learning final project using a
synthetic dataset set in the Western Visayas context.

The result is for educational purposes only. It is not a medical or
psychological diagnosis and must not be used for real academic, medical, or
personal decisions.

## 2. Navigation and disclaimer

The top navigation provides access to:

- The **Predict** page
- The **About the Model** page
- The light and dark mode toggle

A yellow disclaimer remains visible beneath the navigation. It explains that
the data is synthetic and that the application must not be used to make
real-world decisions.

## 3. Prediction form

The prediction form is divided into three groups:

### About you

- Age
- Sex
- Units enrolled
- Current GWA

### Daily habits

- Sleep per night
- Daily screen time
- Caffeine consumption
- Weekly exercise
- Resting heart rate

### This week

- Number of deadlines
- Social support
- Financial worry

Every field has a visible label and an allowed range. Weekly exercise and
resting heart rate are optional because those two columns contain missing
values in the synthetic dataset.

## 4. Input validation demonstration

First, leave a required field blank and move away from it. The application
displays:

> This field is required.

Next, enter a decimal in a whole-number field such as Age. The application
displays:

> Please enter a whole number.

Finally, enter an out-of-range value. For example, entering 16 for Age
displays:

> Age must be between 17 and 25.

Validation errors are presented with both text and an icon, so meaning is not
communicated through color alone. The prediction button remains disabled until
all required fields are valid.

## 5. Example prediction

Select **Fill with example** to enter a demonstration student:

- Age: 21
- Sex: Female
- Units enrolled: 21
- Current GWA: 1.9
- Sleep: 6 hours
- Daily screen time: 6.5 hours
- Caffeine: 2 cups
- Deadlines: 3
- Social support: 3
- Financial worry: 3

The optional exercise and heart-rate fields remain blank.

Select **Predict stress level**. The button displays **Analyzing...** while the
frontend waits for the prediction API.

## 6. Prediction result

The result page presents the predicted stress level in plain language:

- Low stress
- Moderate stress
- High stress

It displays the probabilities for all three classes as horizontal confidence
bars. The predicted class is visually highlighted.

The **What influenced this result** section lists the most important
contributing features and indicates whether each factor increases or decreases
the estimated stress level.

The result also includes general wellbeing reminders and repeats that the
prediction is not a diagnosis.

Select **Check another student** to return to the form. The previously entered
values are preserved so they can be reviewed or adjusted.

## 7. Error handling

If the prediction service is unavailable, the application does not display a
raw server message or stack trace. It presents this friendly message:

> We couldn't get a prediction right now. Please check your connection and try
> again.

The user's inputs remain in the form so the request can be retried.

## 8. About the Model page

Open **About the Model** from the navigation.

The selected algorithm is tuned Multinomial Logistic Regression with
`C = 1.0`. It was selected after comparing four models using 5-fold
cross-validation and a held-out test set.

The S5 Student Stress Level dataset contains 2,200 synthetic student records
and 14 columns. The held-out test set contained 440 students.

The selected model achieved:

- Accuracy: 72.5%
- Macro F1: 0.7288
- Macro Precision: 0.7405
- Macro Recall: 0.7210
- Macro ROC-AUC: 0.8697

The page also presents:

- A four-model comparison
- Per-class results
- Feature importance
- Model limitations
- Privacy and responsible-use information

## 9. Responsive design and accessibility

The interface adapts to desktop, tablet, and mobile screens. On smaller
screens, form fields become a single column and wide data tables can be
scrolled horizontally.

Accessibility features include:

- Visible keyboard focus indicators
- Labels for every field
- Strong text contrast
- Text and icons for validation errors
- Light and dark modes
- Reduced-motion support

## 10. Closing statement

StressCheck demonstrates how a machine-learning classification model can be
presented through a clear, responsive, and accessible user interface.

Because the dataset is synthetic, the application is only an educational
project. It must not be used to diagnose, judge, or label real students.

## 11. Public deployment links

- **Live Web Application:** https://<your-frontend-host>.example
- **Live Prediction API Health Check:** https://<your-render-service>.onrender.com/health