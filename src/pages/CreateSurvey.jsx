import {
  Box,
  Button,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
  IconButton,
  Checkbox,
  FormControlLabel,
  Autocomplete,
  Chip,
  Tooltip,
} from "@mui/material";
import React, { useEffect } from "react";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { useForm, Controller, useFieldArray, useWatch } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import "../styles/createsurvey.css";
import {
  useGetChargingQuery,
  useGetSectionHeaderQuery,
  useGetAnswerQuery,
  usePostSurveyMutation,
} from "../redux/api";

const extractOptions = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  if (Array.isArray(payload?.data?.data)) {
    return payload.data.data;
  }

  return [];
};

// Component to handle attachment checkboxes with proper hook usage
const AttachmentCheckboxes = ({
  control,
  sectionIndex,
  questionIndex,
  setValue,
}) => {
  const questionType = useWatch({
    control,
    name: `sections.${sectionIndex}.questions.${questionIndex}.questionType`,
    defaultValue: "text",
  });

  const hasAttachment = useWatch({
    control,
    name: `sections.${sectionIndex}.questions.${questionIndex}.hasAttachment`,
    defaultValue: false,
  });

  // Don't show attachment checkbox if question type is "attachment"
  if (questionType === "attachment") {
    return null;
  }

  return (
    <>
      <Controller
        name={`sections.${sectionIndex}.questions.${questionIndex}.hasAttachment`}
        control={control}
        render={({ field }) => (
          <FormControlLabel
            control={
              <Checkbox
                {...field}
                checked={field.value}
                onChange={(e) => {
                  field.onChange(e);
                  // Reset attachment optional when unchecking attachment
                  if (!e.target.checked) {
                    setValue(
                      `sections.${sectionIndex}.questions.${questionIndex}.attachmentOptional`,
                      false,
                    );
                  }
                }}
              />
            }
            label="Attachment"
            className="optional-checkbox"
          />
        )}
      />

      <Box sx={{ width: 130, flexShrink: 0 }}>
        {hasAttachment && (
          <Controller
            name={`sections.${sectionIndex}.questions.${questionIndex}.attachmentOptional`}
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={<Checkbox {...field} checked={field.value} />}
                label="(Optional)"
                className="optional-checkbox"
              />
            )}
          />
        )}
      </Box>
    </>
  );
};

// Component to render section questions
const SectionQuestionsRenderer = ({
  sectionIndex,
  control,
  watch,
  setValue,
  errors,
  answerOptions,
}) => {
  const {
    fields: questions,
    append: appendQuestion,
    remove: removeQuestion,
  } = useFieldArray({
    control,
    name: `sections.${sectionIndex}.questions`,
  });

  const addQuestion = () => {
    appendQuestion({
      questionText: "",
      questionType: "text",
      isOptional: false,
      selectedAnswers: [],
      hasAttachment: false,
      attachmentOptional: false,
    });
  };

  return (
    <>
      {questions.map((question, questionIndex) => (
        <Box key={question.id} className="question-card">
          <Box className="question-header">
            <Typography variant="subtitle1" fontWeight="bold">
              Question {questionIndex + 1}
            </Typography>
            <IconButton
              onClick={() => removeQuestion(questionIndex)}
              size="small"
              color="error"
            >
              <DeleteOutlineIcon />
            </IconButton>
          </Box>

          <Controller
            name={`sections.${sectionIndex}.questions.${questionIndex}.questionText`}
            control={control}
            rules={{ required: "Question text is required" }}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Survey Question"
                variant="outlined"
                placeholder="Enter your question here..."
                className="question-text-field"
                error={
                  !!errors?.sections?.[sectionIndex]?.questions?.[questionIndex]
                    ?.questionText
                }
                helperText={
                  errors?.sections?.[sectionIndex]?.questions?.[questionIndex]
                    ?.questionText?.message
                }
              />
            )}
          />

          <Box
            className="question-type-row"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <Controller
              name={`sections.${sectionIndex}.questions.${questionIndex}.questionType`}
              control={control}
              render={({ field }) => (
                <FormControl sx={{ width: 400 }}>
                  <InputLabel>Question Type</InputLabel>
                  <Select {...field} label="Question Type">
                    <MenuItem value="text">Text</MenuItem>
                    <MenuItem value="textarea">Text Area</MenuItem>
                    <MenuItem value="multiple_choice">Multiple Choice</MenuItem>
                    <MenuItem value="checkbox">Checkbox</MenuItem>
                    <MenuItem value="attachment">Attachment</MenuItem>
                  </Select>
                </FormControl>
              )}
            />

            <Controller
              name={`sections.${sectionIndex}.questions.${questionIndex}.isOptional`}
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox {...field} checked={field.value} />}
                  label="Optional"
                  className="optional-checkbox"
                />
              )}
            />

            <AttachmentCheckboxes
              control={control}
              sectionIndex={sectionIndex}
              questionIndex={questionIndex}
              setValue={setValue}
            />
          </Box>

          <Controller
            name={`sections.${sectionIndex}.questions.${questionIndex}.selectedAnswers`}
            control={control}
            rules={{
              validate: (value) => {
                const questionType = watch(
                  `sections.${sectionIndex}.questions.${questionIndex}.questionType`,
                );
                if (
                  questionType === "multiple_choice" ||
                  questionType === "checkbox"
                ) {
                  return (
                    (value && value.length > 0) ||
                    "At least one answer is required for multiple choice/checkbox questions"
                  );
                }
                return true;
              },
            }}
            render={({ field }) => {
              const currentQuestionType = useWatch({
                control,
                name: `sections.${sectionIndex}.questions.${questionIndex}.questionType`,
                defaultValue: "text",
              });

              const isAnswerSelectionEnabled =
                currentQuestionType === "multiple_choice" ||
                currentQuestionType === "checkbox";

              return (
                <FormControl
                  fullWidth
                  error={
                    !!errors?.sections?.[sectionIndex]?.questions?.[
                      questionIndex
                    ]?.selectedAnswers
                  }
                >
                  <Autocomplete
                    {...field}
                    multiple
                    disableCloseOnSelect
                    options={answerOptions}
                    disabled={!isAnswerSelectionEnabled}
                    getOptionLabel={(option) => option?.answer || ""}
                    isOptionEqualToValue={(option, value) =>
                      option.id === value.id
                    }
                    onChange={(event, newValue) => field.onChange(newValue)}
                    filterSelectedOptions
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Select Possible Answers"
                        placeholder={
                          isAnswerSelectionEnabled
                            ? "Choose from answer masterlist"
                            : "Not applicable for this question type"
                        }
                        error={
                          !!errors?.sections?.[sectionIndex]?.questions?.[
                            questionIndex
                          ]?.selectedAnswers
                        }
                        helperText={
                          errors?.sections?.[sectionIndex]?.questions?.[
                            questionIndex
                          ]?.selectedAnswers?.message
                        }
                      />
                    )}
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip
                          label={option.answer}
                          {...getTagProps({ index })}
                          key={option.id}
                        />
                      ))
                    }
                  />
                </FormControl>
              );
            }}
          />
        </Box>
      ))}

      <Box className="add-question-control">
        <Typography className="add-question-note">Add Question</Typography>
        <Button
          className="add-question-btn"
          onClick={addQuestion}
          type="button"
        >
          <AddOutlinedIcon className="add-question-icon" />
          <Typography className="add-question-text">CREATE</Typography>
        </Button>
      </Box>
    </>
  );
};

const CreateSurvey = () => {
  const navigate = useNavigate();

  // Fetch masterlist data
  const { data: chargingData } = useGetChargingQuery({
    page: 1,
    per_page: 1000,
    status: "active",
  });

  const { data: sectionHeaderData } = useGetSectionHeaderQuery({
    page: 1,
    per_page: 100,
    status: "active",
  });

  const {
    data: answerData,
    isLoading: answerIsLoading,
    isError: answerIsError,
  } = useGetAnswerQuery({
    status: "active",
    pagination: "none",
  });

  const [postSurvey, { isLoading: isPostLoading }] = usePostSurveyMutation();

  // Variables
  const chargingOptions = extractOptions(chargingData);
  const sectionHeaderOptions = sectionHeaderData?.data?.data || [];
  const answerOptions = answerData?.data || [];

  // React Hook Form setup
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid },
  } = useForm({
    defaultValues: {
      name: "",
      description: "",
      charging_ids: [],
      date_start: null,
      date_end: null,
      sections: [],
    },
  });

  // Watch start date for validation
  const startDate = watch("date_start");

  // Watch sections for validation
  const sections_data = watch("sections");

  // Reset end date when start date changes
  useEffect(() => {
    setValue("date_end", null);
  }, [startDate, setValue]);

  // Field array for sections
  const {
    fields: sections,
    append: appendSection,
    remove: removeSection,
  } = useFieldArray({
    control,
    name: "sections",
  });

  // Functions
  const addSection = () => {
    appendSection({
      sectionHeader: null,
      questions: [],
    });
  };

  const onPublish = handleSubmit(async (data) => {
    // Format the data according to backend requirements
    const formattedData = {
      name: data.name,
      description: data.description,
      date_start: data.date_start?.format("YYYY-MM-DD"),
      date_end: data.date_end?.format("YYYY-MM-DD"),
      charging_ids: data.charging_ids?.map((charging) => charging.id) || [],
      sections: data.sections.map((section) => ({
        section_header_id: section.sectionHeader?.id,
        questions: section.questions.map((question, index) => {
          // Determine attachment value
          let attachmentValue = "none";

          // For attachment type questions, attachment is "none"
          if (question.questionType === "attachment") {
            attachmentValue = "none";
          } else if (question.hasAttachment) {
            // For other question types, check the hasAttachment checkbox
            attachmentValue = question.attachmentOptional
              ? "optional"
              : "required";
          }

          const formattedQuestion = {
            number: index + 1,
            question: question.questionText,
            type:
              question.questionType === "text"
                ? "Text"
                : question.questionType === "textarea"
                  ? "Textarea"
                  : question.questionType === "multiple_choice"
                    ? "Multiple Choice"
                    : question.questionType === "checkbox"
                      ? "Checkbox"
                      : question.questionType === "attachment"
                        ? "Attachment"
                        : "Text",
            is_optional: question.isOptional,
            attachment: attachmentValue,
          };

          // Add answer_choices only for multiple choice and checkbox
          if (
            question.questionType === "multiple_choice" ||
            question.questionType === "checkbox"
          ) {
            formattedQuestion.answer_choices =
              question.selectedAnswers?.map((answer) => answer.id) || [];
          } else {
            formattedQuestion.answer_choices = [];
          }

          return formattedQuestion;
        }),
      })),
    };

    try {
      const response = await postSurvey(formattedData).unwrap();
      toast.success("Survey published successfully!");
      // Navigate to survey page with the created survey ID
      if (response?.data?.id) {
        navigate(`/surveypage`);
      }
    } catch (error) {
      toast.error(
        error?.data?.message || "Failed to publish survey. Please try again.",
      );
    }
  });

  return (
    <Box className="create-survey-main">
      <Box className="create-survey-body">
        <Box className="create-survey-header">
          <Typography className="create-survey-title">Survey</Typography>
        </Box>

        <form onSubmit={onPublish}>
          <Box className="survey-info-container">
            <Typography className="section-label">Survey Info</Typography>
            <Divider className="section-divider" />

            <Box className="form-fields-wrapper">
              <Controller
                name="name"
                control={control}
                rules={{ required: "Survey title is required" }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Survey Title"
                    variant="outlined"
                    fullWidth
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    placeholder="Enter survey title"
                  />
                )}
              />

              <Controller
                name="description"
                control={control}
                rules={{ required: "Survey description is required" }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Survey Description"
                    variant="outlined"
                    fullWidth
                    multiline
                    rows={3}
                    error={!!errors.description}
                    helperText={errors.description?.message}
                    placeholder="Enter survey description "
                  />
                )}
              />

              <Controller
                name="charging_ids"
                control={control}
                rules={{
                  required: "At least one charging department is required",
                  validate: (value) =>
                    value && value.length > 0
                      ? true
                      : "At least one charging department is required",
                }}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.charging_ids}>
                    {(() => {
                      const selectedCharging = field.value || [];
                      const selectedIds = new Set(
                        selectedCharging.map((charging) => charging.id),
                      );
                      const allSelected =
                        chargingOptions.length > 0 &&
                        chargingOptions.every((option) =>
                          selectedIds.has(option.id),
                        );
                      const someSelected =
                        selectedCharging.length > 0 && !allSelected;

                      return (
                        <>
                          <Autocomplete
                            {...field}
                            multiple
                            disableCloseOnSelect
                            options={chargingOptions}
                            getOptionLabel={(option) => option.name || ""}
                            isOptionEqualToValue={(option, value) =>
                              option.id === value.id
                            }
                            onChange={(event, newValue) =>
                              field.onChange(newValue)
                            }
                            filterSelectedOptions
                            renderTags={(tagValue, getTagProps) => {
                              const visibleTags = tagValue.slice(0, 3);
                              const hiddenCount =
                                tagValue.length - visibleTags.length;
                              const hiddenChargingNames = tagValue
                                .slice(3)
                                .map((option) => option.name || "")
                                .join(", ");

                              return [
                                ...visibleTags.map((option, index) => {
                                  const { key, ...tagProps } = getTagProps({
                                    index,
                                  });
                                  return (
                                    <Chip
                                      key={key}
                                      label={option.name || ""}
                                      size="small"
                                      {...tagProps}
                                    />
                                  );
                                }),
                                hiddenCount > 0 ? (
                                  <Tooltip
                                    key="charging-more-count"
                                    title={hiddenChargingNames}
                                    arrow
                                    placement="top"
                                  >
                                    <Chip
                                      label={`+${hiddenCount} more`}
                                      size="small"
                                    />
                                  </Tooltip>
                                ) : null,
                              ];
                            }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Charging Department"
                                placeholder="Select departments"
                                error={!!errors.charging_ids}
                                helperText={errors.charging_ids?.message}
                              />
                            )}
                          />
                          <FormControlLabel
                            sx={{ mt: 0.5 }}
                            control={
                              <Checkbox
                                checked={allSelected}
                                indeterminate={someSelected}
                                onChange={(event) =>
                                  field.onChange(
                                    event.target.checked ? chargingOptions : [],
                                  )
                                }
                                disabled={chargingOptions.length === 0}
                              />
                            }
                            label={`Select All Charging (${chargingOptions.length})`}
                          />
                        </>
                      );
                    })()}
                  </FormControl>
                )}
              />

              <Box className="date-pickers-row">
                <Controller
                  name="date_start"
                  control={control}
                  rules={{ required: "Start date is required" }}
                  render={({ field }) => (
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker
                        {...field}
                        label="Start Date"
                        disablePast
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            error: !!errors.date_start,
                            helperText: errors.date_start?.message,
                          },
                        }}
                      />
                    </LocalizationProvider>
                  )}
                />

                <Controller
                  name="date_end"
                  control={control}
                  rules={{
                    required: "End date is required",
                    validate: (value) =>
                      !startDate || value?.isAfter(startDate)
                        ? true
                        : "End date must be after start date",
                  }}
                  render={({ field }) => (
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker
                        {...field}
                        label="End Date"
                        minDate={startDate}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            error: !!errors.date_end,
                            helperText: errors.date_end?.message,
                          },
                        }}
                      />
                    </LocalizationProvider>
                  )}
                />
              </Box>
            </Box>
          </Box>

          <Box className="add-questions-container">
            <Typography className="section-label">Survey Sections</Typography>
            <Divider className="section-divider" />

            <Box className="questions-list-container">
              <Box className="questions-wrapper">
                {sections.map((section, sectionIndex) => (
                  <Box key={section.id} className="section-card">
                    <Box className="section-header-container">
                      <Box className="section-header-row">
                        <Typography
                          variant="h6"
                          fontWeight="bold"
                          className="section-title"
                        >
                          Section {sectionIndex + 1}
                        </Typography>
                        <Controller
                          name={`sections.${sectionIndex}.sectionHeader`}
                          control={control}
                          rules={{ required: "Section header is required" }}
                          render={({ field }) => (
                            <FormControl
                              fullWidth
                              error={
                                !!errors?.sections?.[sectionIndex]
                                  ?.sectionHeader
                              }
                            >
                              <Autocomplete
                                {...field}
                                options={sectionHeaderOptions}
                                getOptionLabel={(option) => option?.name || ""}
                                onChange={(event, newValue) =>
                                  field.onChange(newValue)
                                }
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    label="Select Section Header"
                                    placeholder="Choose from masterlist"
                                    error={
                                      !!errors?.sections?.[sectionIndex]
                                        ?.sectionHeader
                                    }
                                    helperText={
                                      errors?.sections?.[sectionIndex]
                                        ?.sectionHeader?.message
                                    }
                                  />
                                )}
                              />
                            </FormControl>
                          )}
                        />
                        <IconButton
                          onClick={() => removeSection(sectionIndex)}
                          color="error"
                          className="delete-section-btn"
                        >
                          <DeleteOutlineIcon />
                        </IconButton>
                      </Box>
                    </Box>

                    <Divider className="section-divider" />

                    <Box className="section-questions">
                      <SectionQuestionsRenderer
                        sectionIndex={sectionIndex}
                        control={control}
                        watch={watch}
                        setValue={setValue}
                        errors={errors}
                        answerOptions={answerOptions}
                      />
                    </Box>
                  </Box>
                ))}

                <Button
                  className="add-question-btn"
                  onClick={addSection}
                  type="button"
                >
                  <AddOutlinedIcon className="add-question-icon" />
                  <Typography className="add-question-text">SECTION</Typography>
                </Button>
              </Box>
            </Box>
          </Box>

          <Box className="action-buttons-container">
            <Box className="action-buttons-row">
              <Button
                variant="contained"
                className="btn-contained-primary"
                type="submit"
                disabled={
                  !isValid || isPostLoading || sections_data.length === 0
                }
              >
                {isPostLoading ? "PUBLISHING..." : "PUBLISH"}
              </Button>
            </Box>
          </Box>
        </form>
      </Box>
    </Box>
  );
};

export default CreateSurvey;
