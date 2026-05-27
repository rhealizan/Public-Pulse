import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  TextField,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import "../styles/charging.css";
import {
  usePostQuestionnaireMutation,
  usePutQuestionnaireMutation,
  useGetSectionHeaderQuery,
} from "../redux/api";
import { get, useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { toast } from "sonner";

const schema = yup.object().shape({
  id: yup.string().nullable(),
  section_header_id: yup
    .string()
    .required("Section Header is required")
    .label("Section Header"),
  question_type: yup
    .string()
    .required("Question Type is required")
    .label("Question Type"),
  question: yup.string().required("Question is required").label("Question"),
});

const AddQuestionnaire = ({ setOpen, getData }) => {
  const [questionType, setQuestionType] = useState("");
  const [answers, setAnswers] = useState([""]);

  const { data: sectionHeaders } = useGetSectionHeaderQuery({
    status: "active",
    pagination: "none",
  });

  const [postQuestionnaire, { isLoading: isPostLoading }] =
    usePostQuestionnaireMutation();
  const [putQuestionnaire, { isLoading: isPutLoading }] =
    usePutQuestionnaireMutation();

  const isLoading = isPostLoading || isPutLoading;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    setError,
    formState: { errors, isValid },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: {
      id: null,
      section_header_id: "",
      question_type: "",
      question: "",
    },
  });

  const watchQuestionType = watch("question_type");

  useEffect(() => {
    setQuestionType(watchQuestionType);
    if (watchQuestionType === "text" || watchQuestionType === "textarea") {
      setAnswers([""]);
    }
  }, [watchQuestionType]);

  const handleAddAnswer = () => {
    setAnswers([...answers, ""]);
  };

  const handleRemoveAnswer = (index) => {
    const newAnswers = answers.filter((_, i) => i !== index);
    setAnswers(newAnswers);
  };

  const handleAnswerChange = (index, value) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const onSubmit = async (data) => {
    const payload = {
      ...data,
      answers:
        questionType === "multiplechoice" || questionType === "checkbox"
          ? answers.filter((a) => a.trim() !== "")
          : [],
    };

    if (!data?.id) {
      await postQuestionnaire(payload)
        .unwrap()
        .then(() => {
          toast.success("Success!", {
            description: "Questionnaire added successfully! ",
            duration: 1500,
          });

          setOpen(false);
        })
        .catch((error) => {
          toast.error("Error!", {
            description: error.data.message,
          });

          // Set backend validation errors on fields
          if (error.data?.errors) {
            Object.keys(error.data.errors).forEach((field) => {
              setError(field, {
                type: "manual",
                message: error.data.errors[field][0],
              });
            });
          }
        });
    } else {
      await putQuestionnaire(payload)
        .unwrap()
        .then(() => {
          toast.success("Success!", {
            description: "Questionnaire updated successfully! ",
            duration: 1500,
          });
          setOpen(false);
        })
        .catch((error) => {
          toast.error("Error!", {
            description: error.data.message,
          });

          // Set backend validation errors on fields
          if (error.data?.errors) {
            Object.keys(error.data.errors).forEach((field) => {
              setError(field, {
                type: "manual",
                message: error.data.errors[field][0],
              });
            });
          }
        });
    }
  };

  const handleDialogClose = () => {
    setOpen(false);
  };

  useEffect(() => {
    if (getData) {
      setValue("id", getData?.id);
      setValue("section_header_id", getData?.section_header_id || "");
      setValue("question_type", getData?.question_type || "");
      setValue("question", getData?.question || "");
      if (getData?.answers) {
        setAnswers(getData.answers);
      }
    }
  }, [getData]);

  return (
    <Box
      className="charging-dialog-container"
      component="form"
      onSubmit={handleSubmit(onSubmit)}
    >
      <DialogTitle className="charging-dialog-title">
        <Typography className="dialog-title-text">
          {getData ? "Edit Questionnaire" : "Add Questionnaire"}
        </Typography>
        <IconButton onClick={handleDialogClose} className="close-icon">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent className="charging-dialog-content">
        <Box
          sx={{
            borderRadius: "8px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          <FormControl fullWidth error={!!errors.section_header_id}>
            <InputLabel>Section Header</InputLabel>
            <Select
              {...register("section_header_id")}
              value={watch("section_header_id")}
              onChange={(e) => setValue("section_header_id", e.target.value)}
              label="Section Header"
            >
              {sectionHeaders?.data?.map((header) => (
                <MenuItem key={header.id} value={header.id}>
                  {header.name}
                </MenuItem>
              ))}
            </Select>
            {errors.section_header_id && (
              <Typography
                variant="caption"
                color="error"
                sx={{ mt: 0.5, ml: 1.75 }}
              >
                {errors.section_header_id.message}
              </Typography>
            )}
          </FormControl>

          <FormControl fullWidth error={!!errors.question_type}>
            <InputLabel>Question Type</InputLabel>
            <Select
              {...register("question_type")}
              value={watch("question_type")}
              onChange={(e) => setValue("question_type", e.target.value)}
              label="Question Type"
            >
              <MenuItem value="text">Text</MenuItem>
              <MenuItem value="textarea">Text Area</MenuItem>
              <MenuItem value="multiplechoice">Multiple Choice</MenuItem>
              <MenuItem value="checkbox">Checkbox</MenuItem>
              <MenuItem value="optional">Optional</MenuItem>
            </Select>
            {errors.question_type && (
              <Typography
                variant="caption"
                color="error"
                sx={{ mt: 0.5, ml: 1.75 }}
              >
                {errors.question_type.message}
              </Typography>
            )}
          </FormControl>

          {questionType && (
            <>
              <TextField
                label="Question"
                {...register("question")}
                multiline={questionType === "textarea"}
                rows={questionType === "textarea" ? 3 : 1}
                error={!!errors.question}
                helperText={errors.question?.message}
              />

              {(questionType === "multiplechoice" ||
                questionType === "checkbox") && (
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: "12px" }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    Answer Options
                  </Typography>
                  {answers.map((answer, index) => (
                    <Box
                      key={index}
                      sx={{ display: "flex", gap: "8px", alignItems: "center" }}
                    >
                      <TextField
                        fullWidth
                        label={`Option ${index + 1}`}
                        value={answer}
                        onChange={(e) =>
                          handleAnswerChange(index, e.target.value)
                        }
                      />
                      {answers.length > 1 && (
                        <IconButton
                          color="error"
                          onClick={() => handleRemoveAnswer(index)}
                          size="small"
                        >
                          <DeleteIcon />
                        </IconButton>
                      )}
                    </Box>
                  ))}
                  <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={handleAddAnswer}
                    sx={{ alignSelf: "flex-start" }}
                  >
                    Add Option
                  </Button>
                </Box>
              )}

              {questionType === "text" && (
                <TextField
                  label="Answer (for reference only)"
                  placeholder="Expected answer format"
                  disabled
                  helperText="Users will provide text input"
                />
              )}

              {questionType === "textarea" && (
                <TextField
                  label="Answer (for reference only)"
                  placeholder="Expected answer format"
                  multiline
                  rows={3}
                  disabled
                  helperText="Users will provide long-form text"
                />
              )}

              {questionType === "optional" && (
                <TextField
                  label="Answer (for reference only)"
                  placeholder="Optional response"
                  disabled
                  helperText="This question is optional for users"
                />
              )}
            </>
          )}
        </Box>
      </DialogContent>

      <DialogActions className="charging-dialog-actions">
        <Button
          onClick={handleDialogClose}
          className="cancel-button"
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          type="submit"
          className="save-button"
          loading={isLoading}
          loadingPosition="start"
          disabled={isLoading || !isValid}
        >
          {getData ? "Update" : "Create"}
        </Button>
      </DialogActions>
    </Box>
  );
};

export default AddQuestionnaire;
