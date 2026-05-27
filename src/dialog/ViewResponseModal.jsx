import React, { useState } from "react";
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  Typography,
  Divider,
  Chip,
  TextField,
  FormControl,
  Radio,
  RadioGroup,
  FormControlLabel,
  Checkbox,
  FormGroup,
  Button,
  IconButton,
} from "@mui/material";
import ArrowBackIosOutlinedIcon from "@mui/icons-material/ArrowBackIosOutlined";
import CloseIcon from "@mui/icons-material/Close";
import AttachmentIcon from "@mui/icons-material/Attachment";
import VisibilityIcon from "@mui/icons-material/Visibility";
import Lottie from "lottie-react";
import NoDataFoundAnimation from "../assets/animation/NoDataFound.json";
import "../styles/surveypage.css";
import TrailLoading from "../components/TrailLoading";

const ViewResponseModal = ({
  open,
  setOpen,
  responseData,
  onBack,
  isLoadingResponse = false,
}) => {
  const isUserReadOnly = localStorage.getItem("is_read_only") === "true";
  const [attachmentModalOpen, setAttachmentModalOpen] = useState(false);
  const [currentAttachment, setCurrentAttachment] = useState(null);

  const handleDialogClose = () => {
    setOpen(false);
  };

  const handleBackClick = () => {
    if (typeof onBack === "function") {
      onBack();
      return;
    }
    handleDialogClose();
  };

  const handleViewAttachment = (attachmentUrl) => {
    setCurrentAttachment(attachmentUrl);
    setAttachmentModalOpen(true);
  };

  const handleCloseAttachmentModal = () => {
    setAttachmentModalOpen(false);
    setCurrentAttachment(null);
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Map question type from backend format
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
      onClose={attachmentModalOpen ? undefined : handleDialogClose}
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
          <Box className="dialog-back" onClick={handleBackClick}>
            <ArrowBackIosOutlinedIcon className="survey-back-icon" />
          </Box>
          <CloseIcon className="dialog-close" onClick={handleDialogClose} />
        </DialogTitle>

        <DialogContent className="take-survey-dialog-content">
          {isLoadingResponse ? (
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
          ) : !responseData ? (
            <Box
              sx={{
                textAlign: "center",
                padding: "40px",
              }}
            >
              <Box sx={{ maxWidth: "400px", margin: "0 auto" }}>
                <Lottie animationData={NoDataFoundAnimation} />
              </Box>
              <Typography
                color="text.secondary"
                mt={3}
                fontSize="1.1rem"
                fontWeight={500}
              >
                No response data available.
              </Typography>
            </Box>
          ) : (
            <Box className="take-survey-content">
              {(() => {
                const { survey_form, user_id, answers, date_taken } =
                  responseData;

                // Get answer for a specific question
                const getAnswerForQuestion = (
                  sectionHeaderId,
                  questionNumber,
                ) => {
                  const sectionAnswers = answers.find(
                    (ans) =>
                      String(ans.section_header_id) === String(sectionHeaderId),
                  );
                  if (!sectionAnswers) return { answer: "", attachment: null };

                  const questionAnswer = sectionAnswers.questions.find(
                    (q) => String(q.question_number) === String(questionNumber),
                  );
                  return questionAnswer
                    ? {
                        answer: questionAnswer.answer || "",
                        attachment: questionAnswer.attachment || null,
                      }
                    : { answer: "", attachment: null };
                };

                return (
                  <>
                    {/* Survey Info Header */}
                    <Box className="survey-info-header">
                      <Typography
                        variant="h5"
                        fontWeight="bold"
                        gutterBottom
                        className="survey-title-centered"
                      >
                        {survey_form.name}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom
                        className="survey-description-centered"
                      >
                        {survey_form.description}
                      </Typography>

                      {isUserReadOnly &&
                        survey_form.chargings &&
                        survey_form.chargings.length > 0 && (
                          <Box className="survey-charging-chips">
                            {survey_form.chargings.map((dept, index) => (
                              <Chip
                                key={index}
                                label={dept.name}
                                size="small"
                                color="primary"
                                variant="outlined"
                              />
                            ))}
                          </Box>
                        )}

                      {isUserReadOnly && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          className="survey-period-text"
                        >
                          Period: {formatDate(survey_form.date_start)} -{" "}
                          {formatDate(survey_form.date_end)}
                        </Typography>
                      )}

                      <Typography
                        variant="caption"
                        color="primary"
                        className="survey-period-text survey-date-taken"
                      >
                        Date Taken: {formatDate(date_taken)}
                      </Typography>
                    </Box>

                    <Divider className="survey-divider" />

                    {/* Survey Sections */}
                    {survey_form.section_headers &&
                      survey_form.section_headers.map(
                        (sectionHeader, sectionIndex) => (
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
                                          const answerData =
                                            getAnswerForQuestion(
                                              sectionHeader.id,
                                              question.number,
                                            );
                                          const answerValue = answerData.answer;
                                          const attachment =
                                            answerData.attachment;

                                          return (
                                            <Box
                                              key={questionIndex}
                                              className="survey-question survey-question-box"
                                            >
                                              <Typography
                                                variant="subtitle1"
                                                fontWeight="500"
                                                gutterBottom
                                              >
                                                {question.number}.{" "}
                                                {question.question}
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

                                              {/* Text Input */}
                                              {questionType === "text" && (
                                                <>
                                                  <TextField
                                                    fullWidth
                                                    variant="outlined"
                                                    size="small"
                                                    className="survey-form-control"
                                                    value={answerValue}
                                                    slotProps={{
                                                      input: {
                                                        readOnly: true,
                                                      },
                                                    }}
                                                    sx={{
                                                      "& .MuiInputBase-root": {
                                                        backgroundColor:
                                                          "#f0f8ff",
                                                      },
                                                    }}
                                                  />

                                                  {/* Display attachment button if available */}
                                                  {attachment && (
                                                    <Box mt={1}>
                                                      <Button
                                                        variant="outlined"
                                                        size="small"
                                                        startIcon={
                                                          <AttachmentIcon />
                                                        }
                                                        onClick={() =>
                                                          handleViewAttachment(
                                                            attachment,
                                                          )
                                                        }
                                                        sx={{
                                                          mr: 1,
                                                          mb: 1,
                                                        }}
                                                      >
                                                        View Attachment
                                                      </Button>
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
                                                    multiline
                                                    rows={4}
                                                    size="small"
                                                    className="survey-form-control"
                                                    value={answerValue}
                                                    slotProps={{
                                                      input: {
                                                        readOnly: true,
                                                      },
                                                    }}
                                                    sx={{
                                                      "& .MuiInputBase-root": {
                                                        backgroundColor:
                                                          "#f0f8ff",
                                                      },
                                                    }}
                                                  />

                                                  {/* Display attachment button if available */}
                                                  {attachment && (
                                                    <Box mt={1}>
                                                      <Button
                                                        variant="outlined"
                                                        size="small"
                                                        startIcon={
                                                          <AttachmentIcon />
                                                        }
                                                        onClick={() =>
                                                          handleViewAttachment(
                                                            attachment,
                                                          )
                                                        }
                                                        sx={{
                                                          mr: 1,
                                                          mb: 1,
                                                        }}
                                                      >
                                                        View Attachment
                                                      </Button>
                                                    </Box>
                                                  )}
                                                </>
                                              )}

                                              {/* Multiple Choice */}
                                              {questionType ===
                                                "multiple_choice" && (
                                                <>
                                                  <FormControl
                                                    component="fieldset"
                                                    className="survey-form-control"
                                                    disabled
                                                  >
                                                    <RadioGroup
                                                      value={answerValue}
                                                    >
                                                      {question.answer_choices?.map(
                                                        (
                                                          choice,
                                                          choiceIndex,
                                                        ) => (
                                                          <FormControlLabel
                                                            key={choiceIndex}
                                                            value={choice}
                                                            control={<Radio />}
                                                            label={choice}
                                                            sx={{
                                                              "& .MuiFormControlLabel-label":
                                                                {
                                                                  color:
                                                                    answerValue ===
                                                                    choice
                                                                      ? "#1976d2"
                                                                      : "inherit",
                                                                  fontWeight:
                                                                    answerValue ===
                                                                    choice
                                                                      ? 600
                                                                      : 400,
                                                                },
                                                            }}
                                                          />
                                                        ),
                                                      )}
                                                    </RadioGroup>
                                                  </FormControl>

                                                  {/* Display attachment button if available */}
                                                  {attachment && (
                                                    <Box mt={1}>
                                                      <Button
                                                        variant="outlined"
                                                        size="small"
                                                        startIcon={
                                                          <AttachmentIcon />
                                                        }
                                                        onClick={() =>
                                                          handleViewAttachment(
                                                            attachment,
                                                          )
                                                        }
                                                        sx={{
                                                          mr: 1,
                                                          mb: 1,
                                                        }}
                                                      >
                                                        View Attachment
                                                      </Button>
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
                                                    disabled
                                                  >
                                                    <FormGroup>
                                                      {question.answer_choices?.map(
                                                        (
                                                          choice,
                                                          choiceIndex,
                                                        ) => {
                                                          const selectedAnswers =
                                                            answerValue
                                                              .split(", ")
                                                              .map((a) =>
                                                                a.trim(),
                                                              );
                                                          const isChecked =
                                                            selectedAnswers.includes(
                                                              choice,
                                                            );

                                                          return (
                                                            <FormControlLabel
                                                              key={choiceIndex}
                                                              control={
                                                                <Checkbox
                                                                  checked={
                                                                    isChecked
                                                                  }
                                                                />
                                                              }
                                                              label={choice}
                                                              sx={{
                                                                "& .MuiFormControlLabel-label":
                                                                  {
                                                                    color:
                                                                      isChecked
                                                                        ? "#1976d2"
                                                                        : "inherit",
                                                                    fontWeight:
                                                                      isChecked
                                                                        ? 600
                                                                        : 400,
                                                                  },
                                                              }}
                                                            />
                                                          );
                                                        },
                                                      )}
                                                    </FormGroup>
                                                  </FormControl>

                                                  {/* Display attachment button if available */}
                                                  {attachment && (
                                                    <Box mt={1}>
                                                      <Button
                                                        variant="outlined"
                                                        size="small"
                                                        startIcon={
                                                          <AttachmentIcon />
                                                        }
                                                        onClick={() =>
                                                          handleViewAttachment(
                                                            attachment,
                                                          )
                                                        }
                                                        sx={{
                                                          mr: 1,
                                                          mb: 1,
                                                        }}
                                                      >
                                                        View Attachment
                                                      </Button>
                                                    </Box>
                                                  )}
                                                </>
                                              )}

                                              {/* Attachment Type - Display Attachment Only */}
                                              {questionType ===
                                                "attachment" && (
                                                <Box>
                                                  {attachment ? (
                                                    <Button
                                                      variant="text"
                                                      size="small"
                                                      startIcon={
                                                        <VisibilityIcon />
                                                      }
                                                      onClick={() =>
                                                        handleViewAttachment(
                                                          attachment,
                                                        )
                                                      }
                                                      sx={{
                                                        textTransform:
                                                          "uppercase",
                                                        fontWeight: 500,
                                                      }}
                                                    >
                                                      View Attachment
                                                    </Button>
                                                  ) : (
                                                    <Typography
                                                      variant="body2"
                                                      color="text.secondary"
                                                      sx={{
                                                        fontStyle: "italic",
                                                      }}
                                                    >
                                                      No attachment provided
                                                    </Typography>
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
                        ),
                      )}
                  </>
                );
              })()}
            </Box>
          )}
        </DialogContent>
      </Box>

      {/* Attachment Preview Modal */}
      <Dialog
        open={attachmentModalOpen}
        onClose={handleCloseAttachmentModal}
        maxWidth="lg"
        fullWidth
        disableEscapeKeyDown={false}
        PaperProps={{
          sx: {
            borderRadius: "12px",
            overflow: "hidden",
            maxHeight: "90vh",
          },
        }}
        slotProps={{
          backdrop: {
            onClick: (e) => {
              e.stopPropagation();
              handleCloseAttachmentModal();
            },
          },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "#f5f5f5",
            padding: "12px 24px",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              cursor: "pointer",
              "&:hover": {
                opacity: 0.7,
              },
            }}
            onClick={handleCloseAttachmentModal}
          >
            <ArrowBackIosOutlinedIcon sx={{ fontSize: "18px" }} />
            <Typography variant="h6" fontWeight="bold">
              Attachment Preview
            </Typography>
          </Box>
          <IconButton
            onClick={handleCloseAttachmentModal}
            size="small"
            sx={{
              "&:hover": {
                backgroundColor: "rgba(0, 0, 0, 0.08)",
              },
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent
          sx={{
            padding: 0,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "#f9f9f9",
            minHeight: "400px",
          }}
        >
          {currentAttachment && (
            <Box
              sx={{
                width: "100%",
                height: "100%",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                padding: "16px",
              }}
            >
              {/* Check if it's an image */}
              {currentAttachment.match(
                /\.(jpg|jpeg|png|gif|bmp|webp|svg)$/i,
              ) ? (
                <img
                  src={currentAttachment}
                  alt="Attachment"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "70vh",
                    objectFit: "contain",
                    borderRadius: "8px",
                  }}
                />
              ) : currentAttachment.match(/\.(pdf)$/i) ? (
                // For PDF files
                <iframe
                  src={currentAttachment}
                  title="PDF Preview"
                  style={{
                    width: "100%",
                    height: "70vh",
                    border: "none",
                    borderRadius: "8px",
                  }}
                />
              ) : (
                // For other file types, show a message with download button
                <Box
                  sx={{
                    textAlign: "center",
                    padding: "40px",
                  }}
                >
                  <AttachmentIcon
                    sx={{
                      fontSize: "64px",
                      color: "#9e9e9e",
                      marginBottom: "16px",
                    }}
                  />
                  <Typography
                    variant="body1"
                    color="text.secondary"
                    gutterBottom
                  >
                    Preview not available for this file type
                  </Typography>
                  <Button
                    variant="contained"
                    href={currentAttachment}
                    target="_blank"
                    download
                    sx={{ marginTop: "16px" }}
                    startIcon={<AttachmentIcon />}
                  >
                    Download Attachment
                  </Button>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </Dialog>
  );
};

export default ViewResponseModal;
