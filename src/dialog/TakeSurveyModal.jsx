import React from "react";
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  Typography,
  TextField,
  Divider,
  FormControl,
  Radio,
  RadioGroup,
  FormControlLabel,
  Checkbox,
  FormGroup,
  Button,
  Chip,
  IconButton,
  Tooltip,
} from "@mui/material";
import ArrowBackIosOutlinedIcon from "@mui/icons-material/ArrowBackIosOutlined";
import CloseIcon from "@mui/icons-material/Close";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import {
  useGetSurveyByIdQuery,
  usePostSurveyResponseMutation,
} from "../redux/api";
import { toast } from "sonner";
import NoDataFound from "../pages/NoDataFound";
import "../styles/surveypage.css";
import TrailLoading from "../components/TrailLoading";

const MAX_VISIBLE_CHARGINGS = 3;

const getAttachmentMode = (question) => {
  const rawAttachment = question?.attachment;

  if (typeof rawAttachment === "string") {
    const normalizedAttachment = rawAttachment.trim().toLowerCase();

    if (
      normalizedAttachment === "required" ||
      normalizedAttachment === "optional" ||
      normalizedAttachment === "none"
    ) {
      return normalizedAttachment;
    }

    if (normalizedAttachment.length > 0) {
      return "required";
    }
  }

  if (rawAttachment === true) {
    return "required";
  }

  if (rawAttachment === false || rawAttachment == null) {
    return "none";
  }

  return "none";
};

const hasAttachmentInput = (question) => getAttachmentMode(question) !== "none";

const TakeSurveyModal = ({ setOpen, open, surveyId }) => {
  const [formData, setFormData] = React.useState({});
  const [attachments, setAttachments] = React.useState({});
  const [errorFields, setErrorFields] = React.useState({});
  const [postSurveyResponse, { isLoading: isSubmitting }] =
    usePostSurveyResponseMutation();

  const isUserReadOnly = localStorage.getItem("is_read_only") === "true";

  const handleDialogClose = () => {
    setOpen(false);
    setFormData({});
    setAttachments({});
    setErrorFields({});
  };

  // Fetch survey details by ID
  const {
    data: surveyResponse,
    currentData,
    isLoading,
    isFetching,
    isError,
  } = useGetSurveyByIdQuery(surveyId, {
    skip: !surveyId || !open,
  });

  const surveyData = currentData?.data || surveyResponse?.data;
  const isSurveyLoading =
    open && Boolean(surveyId) && (isLoading || isFetching || !surveyData);
  const surveySections = surveyData?.section_headers || [];

  // Handle input changes
  const handleInputChange = (
    sectionIndex,
    questionnaireIndex,
    questionIndex,
    value,
  ) => {
    const key = `${sectionIndex}-${questionnaireIndex}-${questionIndex}`;
    setFormData((prev) => ({
      ...prev,
      [key]: value,
    }));
    setErrorFields((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  // Handle file attachment
  const handleFileChange = (
    sectionIndex,
    questionnaireIndex,
    questionIndex,
    files,
  ) => {
    const key = `${sectionIndex}-${questionnaireIndex}-${questionIndex}`;
    setAttachments((prev) => ({
      ...prev,
      [key]: files,
    }));
    setErrorFields((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  // Remove file attachment
  const handleRemoveFile = (
    sectionIndex,
    questionnaireIndex,
    questionIndex,
    fileIndex,
  ) => {
    const key = `${sectionIndex}-${questionnaireIndex}-${questionIndex}`;
    const currentFiles = attachments[key] || [];
    const newFiles = currentFiles.filter((_, index) => index !== fileIndex);
    setAttachments((prev) => ({
      ...prev,
      [key]: newFiles.length > 0 ? newFiles : undefined,
    }));
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!surveyData) return;

    // Validate survey period
    const currentDate = new Date();
    const startDate = new Date(surveyData.date_start);
    const endDate = new Date(surveyData.date_end);

    // Set end date to end of day for proper comparison
    endDate.setHours(23, 59, 59, 999);

    if (currentDate < startDate) {
      toast.error("Survey Not Yet Available", {
        description: `This survey will be available starting ${formatDate(surveyData.date_start)}.`,
      });
      return;
    }

    if (currentDate > endDate) {
      toast.error("Survey Period Ended", {
        description: `This survey ended on ${formatDate(surveyData.date_end)}. Submissions are no longer accepted.`,
      });
      return;
    }

    // Validate required fields
    let hasError = false;
    const nextErrorFields = {};
    surveyData.section_headers?.forEach((sectionHeader, sectionIndex) => {
      sectionHeader.questionnaires?.forEach(
        (questionnaire, questionnaireIndex) => {
          questionnaire.questions?.forEach((question, questionIndex) => {
            const fieldKey = `${sectionIndex}-${questionnaireIndex}-${questionIndex}`;
            const value = formData[fieldKey];
            const attachedFiles = attachments[fieldKey];
            const attachmentMode = getAttachmentMode(question);

            // For Attachment type questions, only check if file is attached
            if (question.type === "Attachment") {
              if (!question.is_optional) {
                if (!attachedFiles || attachedFiles.length === 0) {
                  hasError = true;
                  nextErrorFields[fieldKey] = true;
                }
              }
            } else {
              // For other question types, validate the answer
              if (!question.is_optional) {
                // Check if value is empty
                let isEmpty = false;
                if (!value) {
                  isEmpty = true;
                } else if (
                  question.type === "Checkbox" &&
                  typeof value === "object"
                ) {
                  // Check if any checkbox is selected
                  isEmpty = !Object.values(value).some((checked) => checked);
                } else if (typeof value === "string" && value.trim() === "") {
                  isEmpty = true;
                }

                if (isEmpty) {
                  hasError = true;
                  nextErrorFields[fieldKey] = true;
                }
              }

              // Check if attachment is required for this question
              if (
                attachmentMode === "required" &&
                (!attachedFiles || attachedFiles.length === 0)
              ) {
                hasError = true;
                nextErrorFields[fieldKey] = true;
              }
            }
          });
        },
      );
    });

    if (hasError) {
      setErrorFields(nextErrorFields);
      toast.error("Validation Error", {
        description: "Please answer all required questions highlighted in red.",
      });
      return;
    }

    setErrorFields({});

    // Transform formData into the required format
    const answersMap = new Map();

    // Iterate through all questions to ensure attachment-only questions are included
    surveyData.section_headers?.forEach((sectionHeader, sectionIndex) => {
      sectionHeader.questionnaires?.forEach(
        (questionnaire, questionnaireIndex) => {
          questionnaire.questions?.forEach((question, questionIndex) => {
            const fieldKey = `${sectionIndex}-${questionnaireIndex}-${questionIndex}`;
            const value = formData[fieldKey];
            const attachedFiles = attachments[fieldKey];

            const sectionHeaderId = sectionHeader.id;
            const questionNumber = question.number;

            // Initialize section if not exists
            if (!answersMap.has(sectionHeaderId)) {
              answersMap.set(sectionHeaderId, {
                section_header_id: sectionHeaderId,
                questions: [],
              });
            }

            // Format answer based on question type
            let answer = "";

            if (question.type === "Attachment") {
              // For Attachment type, the answer is empty or file names
              answer = attachedFiles
                ? attachedFiles.map((f) => f.name).join(", ")
                : "";
            } else if (
              question.type === "Checkbox" &&
              typeof value === "object"
            ) {
              // Convert checkbox object to comma-separated string of selected choices
              answer = Object.entries(value)
                .filter(([_, isChecked]) => isChecked)
                .map(([choice]) => choice)
                .join(", ");
            } else {
              answer = value || "";
            }

            // Add question answer with attachment if present
            const questionAnswer = {
              question_number: questionNumber,
              answer: answer,
            };

            // Check if this question has attachments
            if (attachedFiles && attachedFiles.length > 0) {
              questionAnswer.attachment = attachedFiles;
            }

            answersMap.get(sectionHeaderId).questions.push(questionAnswer);
          });
        },
      );
    });

    // Convert map to array
    const answers = Array.from(answersMap.values());

    // Prepare FormData for file uploads
    const formDataPayload = new FormData();
    formDataPayload.append("survey_form_id", surveyData.id);

    answers.forEach((section, sectionIdx) => {
      formDataPayload.append(
        `answers[${sectionIdx}][section_header_id]`,
        section.section_header_id,
      );
      section.questions.forEach((q, qIdx) => {
        formDataPayload.append(
          `answers[${sectionIdx}][questions][${qIdx}][question_number]`,
          q.question_number,
        );
        formDataPayload.append(
          `answers[${sectionIdx}][questions][${qIdx}][answer]`,
          q.answer,
        );

        // Append file attachments if present
        if (q.attachment && Array.isArray(q.attachment)) {
          q.attachment.forEach((file) => {
            formDataPayload.append(
              `answers[${sectionIdx}][questions][${qIdx}][attachment]`,
              file,
            );
          });
        }
      });
    });

    try {
      await postSurveyResponse(formDataPayload).unwrap();
      toast.success("Success!", {
        description: "Survey submitted successfully!",
      });
      handleDialogClose();
    } catch (error) {
      // Handle backend error response
      if (error?.data?.errors && Array.isArray(error.data.errors)) {
        error.data.errors.forEach((err) => {
          toast.error(err.title || "Error!", {
            description:
              err.detail || "Failed to submit survey. Please try again.",
          });
        });
      } else {
        toast.error("Error!", {
          description:
            error?.data?.message ||
            "Failed to submit survey. Please try again.",
        });
      }
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Map question type from backend format to display format
  const getQuestionType = (type) => {
    const typeMap = {
      Text: "text",
      Textarea: "textarea",
      "Multiple Choice": "multiple_choice",
      Checkbox: "checkbox",
      Attachment: "attachment",
    };
    return typeMap[type] || "text";
  };

  return (
    <Dialog
      open={open}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "12px",
          overflow: "hidden",
          maxHeight: "90vh",
        },
      }}
    >
      <Box className="take-survey-dialog-wrapper">
        <DialogTitle className="take-survey-dialog-header">
          <Box className="dialog-back" onClick={handleDialogClose}>
            <ArrowBackIosOutlinedIcon className="survey-back-icon" />
          </Box>
          <CloseIcon className="dialog-close" onClick={handleDialogClose} />
        </DialogTitle>

        <DialogContent className="take-survey-dialog-content">
          {isSurveyLoading ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: "300px",
              }}
            >
              <TrailLoading size={90} />
            </Box>
          ) : isError || !surveyData ? (
            <Box
              sx={{
                textAlign: "center",
                padding: "40px",
              }}
            >
              <Box sx={{ maxWidth: "400px", margin: "0 auto" }}>
                <NoDataFound />
              </Box>
              <Typography
                color="error"
                mt={3}
                fontSize="1.1rem"
                fontWeight={500}
              >
                Failed to load survey details. Please try again.
              </Typography>
            </Box>
          ) : (
            <Box className="take-survey-content">
              {/* Survey Info Header */}
              <Box className="survey-info-header">
                <Typography
                  variant="h5"
                  fontWeight="bold"
                  gutterBottom
                  className="survey-title-centered"
                >
                  {surveyData.name}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  gutterBottom
                  className="survey-description-centered"
                >
                  {surveyData.description}
                </Typography>

                {isUserReadOnly &&
                  surveyData.chargings &&
                  surveyData.chargings.length > 0 && (
                    <Box className="survey-charging-chips">
                      {surveyData.chargings
                        .slice(0, MAX_VISIBLE_CHARGINGS)
                        .map((dept, index) => (
                          <Chip
                            key={index}
                            label={dept.name}
                            size="small"
                            color="primary"
                            variant="outlined"
                          />
                        ))}
                      {surveyData.chargings.length > MAX_VISIBLE_CHARGINGS && (
                        <Tooltip
                          title={surveyData.chargings
                            .slice(MAX_VISIBLE_CHARGINGS)
                            .map((dept) => dept.name)
                            .join(", ")}
                          arrow
                          placement="top"
                        >
                          <Chip
                            label={`+${surveyData.chargings.length - MAX_VISIBLE_CHARGINGS} more`}
                            size="small"
                            variant="outlined"
                          />
                        </Tooltip>
                      )}
                    </Box>
                  )}

                {isUserReadOnly && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    className="survey-period-text"
                  >
                    Period: {formatDate(surveyData.date_start)} -{" "}
                    {formatDate(surveyData.date_end)}
                  </Typography>
                )}
              </Box>

              <Divider className="survey-divider" />

              {/* Survey Sections */}
              {surveySections.length > 0 &&
                surveySections.map((sectionHeader, sectionIndex) => (
                  <Box key={sectionIndex}>
                    {sectionHeader.questionnaires &&
                      sectionHeader.questionnaires.map(
                        (questionnaire, questionnaireIndex) => (
                          <Box
                            key={questionnaireIndex}
                            className="survey-section survey-section-box"
                          >
                            <Typography
                              variant="h6"
                              fontWeight="bold"
                              gutterBottom
                              className="survey-section-title"
                            >
                              {sectionHeader.name}
                            </Typography>

                            {questionnaire.questions &&
                              questionnaire.questions.map(
                                (question, questionIndex) => {
                                  const questionType = getQuestionType(
                                    question.type,
                                  );
                                  const fieldKey = `${sectionIndex}-${questionnaireIndex}-${questionIndex}`;
                                  const hasFieldError = Boolean(
                                    errorFields[fieldKey],
                                  );
                                  const attachmentMode =
                                    getAttachmentMode(question);

                                  return (
                                    <Box
                                      key={questionIndex}
                                      className={`survey-question survey-question-box ${hasFieldError ? "survey-question-box-error" : ""}`}
                                    >
                                      <Typography
                                        variant="subtitle1"
                                        fontWeight="500"
                                        gutterBottom
                                        className={
                                          hasFieldError
                                            ? "survey-question-title-error"
                                            : ""
                                        }
                                      >
                                        {question.number}. {question.question}
                                        {question.is_optional && (
                                          <Typography
                                            component="span"
                                            variant="caption"
                                            color="text.secondary"
                                            className="survey-optional-label"
                                          >
                                            {" "}
                                            (Optional)
                                          </Typography>
                                        )}
                                      </Typography>

                                      {hasFieldError && (
                                        <Typography
                                          variant="caption"
                                          className="survey-validation-error-text"
                                        >
                                          This question is required.
                                        </Typography>
                                      )}

                                      {/* Text Input */}
                                      {questionType === "text" && (
                                        <>
                                          <TextField
                                            fullWidth
                                            variant="outlined"
                                            placeholder="Your answer"
                                            size="small"
                                            className="survey-form-control"
                                            error={hasFieldError}
                                            slotProps={{
                                              input: {
                                                readOnly: isUserReadOnly,
                                              },
                                            }}
                                            value={formData[fieldKey] || ""}
                                            onChange={(e) =>
                                              handleInputChange(
                                                sectionIndex,
                                                questionnaireIndex,
                                                questionIndex,
                                                e.target.value,
                                              )
                                            }
                                            required={!question.is_optional}
                                          />

                                          {/* File Upload for questions with attachments */}
                                          {hasAttachmentInput(question) && (
                                            <Box mt={2}>
                                              <input
                                                accept="image/*,.pdf"
                                                style={{ display: "none" }}
                                                id={`file-upload-${fieldKey}`}
                                                type="file"
                                                multiple
                                                disabled={isUserReadOnly}
                                                onChange={(e) => {
                                                  const files = Array.from(
                                                    e.target.files || [],
                                                  );
                                                  const currentFiles =
                                                    attachments[fieldKey] || [];
                                                  handleFileChange(
                                                    sectionIndex,
                                                    questionnaireIndex,
                                                    questionIndex,
                                                    [...currentFiles, ...files],
                                                  );
                                                }}
                                              />
                                              <label
                                                htmlFor={`file-upload-${fieldKey}`}
                                              >
                                                <Button
                                                  variant="outlined"
                                                  component="span"
                                                  startIcon={<AttachFileIcon />}
                                                  size="small"
                                                  disabled={isUserReadOnly}
                                                >
                                                  Attach File
                                                  {attachmentMode ===
                                                    "optional" && (
                                                    <Typography
                                                      component="span"
                                                      variant="caption"
                                                      sx={{ ml: 0.5 }}
                                                    >
                                                      (Optional)
                                                    </Typography>
                                                  )}
                                                </Button>
                                              </label>

                                              {/* Display attached files */}
                                              {attachments[fieldKey] &&
                                                attachments[fieldKey].length >
                                                  0 && (
                                                  <Box
                                                    mt={1}
                                                    display="flex"
                                                    flexWrap="wrap"
                                                    gap={1}
                                                  >
                                                    {attachments[fieldKey].map(
                                                      (file, fileIndex) => (
                                                        <Chip
                                                          key={fileIndex}
                                                          label={file.name}
                                                          onDelete={
                                                            isUserReadOnly
                                                              ? undefined
                                                              : () =>
                                                                  handleRemoveFile(
                                                                    sectionIndex,
                                                                    questionnaireIndex,
                                                                    questionIndex,
                                                                    fileIndex,
                                                                  )
                                                          }
                                                          size="small"
                                                          color="primary"
                                                          variant="outlined"
                                                        />
                                                      ),
                                                    )}
                                                  </Box>
                                                )}
                                            </Box>
                                          )}
                                        </>
                                      )}

                                      {/* Text Area */}
                                      {questionType === "textarea" && (
                                        <>
                                          <TextField
                                            fullWidth
                                            variant="outlined"
                                            placeholder="Your answer"
                                            multiline
                                            rows={4}
                                            size="small"
                                            className="survey-form-control"
                                            error={hasFieldError}
                                            slotProps={{
                                              input: {
                                                readOnly: isUserReadOnly,
                                              },
                                            }}
                                            value={formData[fieldKey] || ""}
                                            onChange={(e) =>
                                              handleInputChange(
                                                sectionIndex,
                                                questionnaireIndex,
                                                questionIndex,
                                                e.target.value,
                                              )
                                            }
                                            required={!question.is_optional}
                                          />

                                          {/* File Upload for questions with attachments */}
                                          {hasAttachmentInput(question) && (
                                            <Box mt={2}>
                                              <input
                                                accept="image/*,.pdf"
                                                style={{ display: "none" }}
                                                id={`file-upload-${fieldKey}`}
                                                type="file"
                                                multiple
                                                disabled={isUserReadOnly}
                                                onChange={(e) => {
                                                  const files = Array.from(
                                                    e.target.files || [],
                                                  );
                                                  const currentFiles =
                                                    attachments[fieldKey] || [];
                                                  handleFileChange(
                                                    sectionIndex,
                                                    questionnaireIndex,
                                                    questionIndex,
                                                    [...currentFiles, ...files],
                                                  );
                                                }}
                                              />
                                              <label
                                                htmlFor={`file-upload-${fieldKey}`}
                                              >
                                                <Button
                                                  variant="outlined"
                                                  component="span"
                                                  startIcon={<AttachFileIcon />}
                                                  size="small"
                                                  disabled={isUserReadOnly}
                                                >
                                                  Attach File
                                                  {attachmentMode ===
                                                    "optional" && (
                                                    <Typography
                                                      component="span"
                                                      variant="caption"
                                                      sx={{ ml: 0.5 }}
                                                    >
                                                      (Optional)
                                                    </Typography>
                                                  )}
                                                </Button>
                                              </label>

                                              {/* Display attached files */}
                                              {attachments[fieldKey] &&
                                                attachments[fieldKey].length >
                                                  0 && (
                                                  <Box
                                                    mt={1}
                                                    display="flex"
                                                    flexWrap="wrap"
                                                    gap={1}
                                                  >
                                                    {attachments[fieldKey].map(
                                                      (file, fileIndex) => (
                                                        <Chip
                                                          key={fileIndex}
                                                          label={file.name}
                                                          onDelete={
                                                            isUserReadOnly
                                                              ? undefined
                                                              : () =>
                                                                  handleRemoveFile(
                                                                    sectionIndex,
                                                                    questionnaireIndex,
                                                                    questionIndex,
                                                                    fileIndex,
                                                                  )
                                                          }
                                                          size="small"
                                                          color="primary"
                                                          variant="outlined"
                                                        />
                                                      ),
                                                    )}
                                                  </Box>
                                                )}
                                            </Box>
                                          )}
                                        </>
                                      )}

                                      {/* Multiple Choice */}
                                      {questionType === "multiple_choice" && (
                                        <>
                                          <FormControl
                                            component="fieldset"
                                            className="survey-form-control"
                                            error={hasFieldError}
                                            required={!question.is_optional}
                                            disabled={isUserReadOnly}
                                          >
                                            <RadioGroup
                                              value={formData[fieldKey] || ""}
                                              onChange={(e) =>
                                                handleInputChange(
                                                  sectionIndex,
                                                  questionnaireIndex,
                                                  questionIndex,
                                                  e.target.value,
                                                )
                                              }
                                            >
                                              {question.answer_choices?.map(
                                                (choice, choiceIndex) => (
                                                  <FormControlLabel
                                                    key={choiceIndex}
                                                    value={choice}
                                                    control={<Radio />}
                                                    label={choice}
                                                  />
                                                ),
                                              )}
                                            </RadioGroup>
                                          </FormControl>

                                          {/* File Upload for questions with attachments */}
                                          {hasAttachmentInput(question) && (
                                            <Box mt={2}>
                                              <input
                                                accept="image/*,.pdf"
                                                style={{ display: "none" }}
                                                id={`file-upload-${fieldKey}`}
                                                type="file"
                                                multiple
                                                disabled={isUserReadOnly}
                                                onChange={(e) => {
                                                  const files = Array.from(
                                                    e.target.files || [],
                                                  );
                                                  const currentFiles =
                                                    attachments[fieldKey] || [];
                                                  handleFileChange(
                                                    sectionIndex,
                                                    questionnaireIndex,
                                                    questionIndex,
                                                    [...currentFiles, ...files],
                                                  );
                                                }}
                                              />
                                              <label
                                                htmlFor={`file-upload-${fieldKey}`}
                                              >
                                                <Button
                                                  variant="outlined"
                                                  component="span"
                                                  startIcon={<AttachFileIcon />}
                                                  size="small"
                                                  disabled={isUserReadOnly}
                                                >
                                                  Attach File{" "}
                                                  {attachmentMode ===
                                                    "optional" && (
                                                    <Typography
                                                      component="span"
                                                      variant="caption"
                                                      sx={{ ml: 0.5 }}
                                                    >
                                                      (Optional)
                                                    </Typography>
                                                  )}
                                                </Button>
                                              </label>

                                              {/* Display attached files */}
                                              {attachments[fieldKey] &&
                                                attachments[fieldKey].length >
                                                  0 && (
                                                  <Box
                                                    mt={1}
                                                    display="flex"
                                                    flexWrap="wrap"
                                                    gap={1}
                                                  >
                                                    {attachments[fieldKey].map(
                                                      (file, fileIndex) => (
                                                        <Chip
                                                          key={fileIndex}
                                                          label={file.name}
                                                          onDelete={
                                                            isUserReadOnly
                                                              ? undefined
                                                              : () =>
                                                                  handleRemoveFile(
                                                                    sectionIndex,
                                                                    questionnaireIndex,
                                                                    questionIndex,
                                                                    fileIndex,
                                                                  )
                                                          }
                                                          size="small"
                                                          color="primary"
                                                          variant="outlined"
                                                        />
                                                      ),
                                                    )}
                                                  </Box>
                                                )}
                                            </Box>
                                          )}
                                        </>
                                      )}

                                      {/* Checkbox */}
                                      {questionType === "checkbox" && (
                                        <>
                                          <FormControl
                                            component="fieldset"
                                            className="survey-form-control"
                                            error={hasFieldError}
                                            disabled={isUserReadOnly}
                                          >
                                            <FormGroup>
                                              {question.answer_choices?.map(
                                                (choice, choiceIndex) => (
                                                  <FormControlLabel
                                                    key={choiceIndex}
                                                    control={
                                                      <Checkbox
                                                        checked={
                                                          formData[fieldKey]?.[
                                                            choice
                                                          ] || false
                                                        }
                                                        onChange={(e) => {
                                                          const currentChoices =
                                                            formData[
                                                              fieldKey
                                                            ] || {};
                                                          handleInputChange(
                                                            sectionIndex,
                                                            questionnaireIndex,
                                                            questionIndex,
                                                            {
                                                              ...currentChoices,
                                                              [choice]:
                                                                e.target
                                                                  .checked,
                                                            },
                                                          );
                                                        }}
                                                      />
                                                    }
                                                    label={choice}
                                                  />
                                                ),
                                              )}
                                            </FormGroup>
                                          </FormControl>

                                          {/* File Upload for questions with attachments */}
                                          {hasAttachmentInput(question) && (
                                            <Box mt={2}>
                                              <input
                                                accept="image/*,.pdf"
                                                style={{ display: "none" }}
                                                id={`file-upload-${fieldKey}`}
                                                type="file"
                                                multiple
                                                disabled={isUserReadOnly}
                                                onChange={(e) => {
                                                  const files = Array.from(
                                                    e.target.files || [],
                                                  );
                                                  const currentFiles =
                                                    attachments[fieldKey] || [];
                                                  handleFileChange(
                                                    sectionIndex,
                                                    questionnaireIndex,
                                                    questionIndex,
                                                    [...currentFiles, ...files],
                                                  );
                                                }}
                                              />
                                              <label
                                                htmlFor={`file-upload-${fieldKey}`}
                                              >
                                                <Button
                                                  variant="outlined"
                                                  component="span"
                                                  startIcon={<AttachFileIcon />}
                                                  size="small"
                                                  disabled={isUserReadOnly}
                                                >
                                                  Attach File{" "}
                                                  {attachmentMode ===
                                                    "optional" && (
                                                    <Typography
                                                      component="span"
                                                      variant="caption"
                                                      sx={{ ml: 0.5 }}
                                                    >
                                                      (Optional)
                                                    </Typography>
                                                  )}
                                                </Button>
                                              </label>

                                              {/* Display attached files */}
                                              {attachments[fieldKey] &&
                                                attachments[fieldKey].length >
                                                  0 && (
                                                  <Box
                                                    mt={1}
                                                    display="flex"
                                                    flexWrap="wrap"
                                                    gap={1}
                                                  >
                                                    {attachments[fieldKey].map(
                                                      (file, fileIndex) => (
                                                        <Chip
                                                          key={fileIndex}
                                                          label={file.name}
                                                          onDelete={
                                                            isUserReadOnly
                                                              ? undefined
                                                              : () =>
                                                                  handleRemoveFile(
                                                                    sectionIndex,
                                                                    questionnaireIndex,
                                                                    questionIndex,
                                                                    fileIndex,
                                                                  )
                                                          }
                                                          size="small"
                                                          color="primary"
                                                          variant="outlined"
                                                        />
                                                      ),
                                                    )}
                                                  </Box>
                                                )}
                                            </Box>
                                          )}
                                        </>
                                      )}

                                      {/* Attachment Type - File Upload Only */}
                                      {questionType === "attachment" && (
                                        <Box
                                          className={
                                            hasFieldError
                                              ? "survey-attachment-field-error"
                                              : ""
                                          }
                                        >
                                          <input
                                            accept="image/*,.pdf"
                                            style={{ display: "none" }}
                                            id={`file-upload-${fieldKey}`}
                                            type="file"
                                            multiple
                                            disabled={isUserReadOnly}
                                            onChange={(e) => {
                                              const files = Array.from(
                                                e.target.files || [],
                                              );
                                              const currentFiles =
                                                attachments[fieldKey] || [];
                                              handleFileChange(
                                                sectionIndex,
                                                questionnaireIndex,
                                                questionIndex,
                                                [...currentFiles, ...files],
                                              );
                                            }}
                                          />
                                          <label
                                            htmlFor={`file-upload-${fieldKey}`}
                                          >
                                            <Button
                                              variant="outlined"
                                              component="span"
                                              startIcon={<AttachFileIcon />}
                                              size="small"
                                              color={
                                                hasFieldError
                                                  ? "error"
                                                  : "primary"
                                              }
                                              disabled={isUserReadOnly}
                                            >
                                              Attach File
                                            </Button>
                                          </label>

                                          {/* Display attached files */}
                                          {attachments[fieldKey] &&
                                            attachments[fieldKey].length >
                                              0 && (
                                              <Box
                                                mt={1}
                                                display="flex"
                                                flexWrap="wrap"
                                                gap={1}
                                              >
                                                {attachments[fieldKey].map(
                                                  (file, fileIndex) => (
                                                    <Chip
                                                      key={fileIndex}
                                                      label={file.name}
                                                      onDelete={() =>
                                                        handleRemoveFile(
                                                          sectionIndex,
                                                          questionnaireIndex,
                                                          questionIndex,
                                                          fileIndex,
                                                        )
                                                      }
                                                      size="small"
                                                      color="primary"
                                                      variant="outlined"
                                                      disabled={isUserReadOnly}
                                                    />
                                                  ),
                                                )}
                                              </Box>
                                            )}
                                        </Box>
                                      )}
                                    </Box>
                                  );
                                },
                              )}
                          </Box>
                        ),
                      )}
                  </Box>
                ))}

              {/* Submit Button */}
              <Box className="survey-submit-container">
                <Button
                  variant="contained"
                  size="large"
                  className="survey-submit-button"
                  onClick={handleSubmit}
                  disabled={isSubmitting || isUserReadOnly}
                >
                  {isSubmitting ? "Submitting..." : "Submit Survey"}
                </Button>
              </Box>
            </Box>
          )}
        </DialogContent>
      </Box>
    </Dialog>
  );
};

export default TakeSurveyModal;
