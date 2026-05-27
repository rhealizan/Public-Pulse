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
} from "@mui/material";
import React, { useEffect } from "react";
import CloseIcon from "@mui/icons-material/Close";
import "../styles/charging.css";
import {
  usePostSectionHeaderMutation,
  usePutSectionHeaderMutation,
} from "../redux/api";
import { get, useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { toast } from "sonner";

const extractApiErrorMessage = (error, fallbackMessage) => {
  const errorList = error?.data?.errors;

  if (Array.isArray(errorList) && errorList.length > 0) {
    return errorList[0]?.detail || errorList[0]?.title || fallbackMessage;
  }

  if (typeof errorList === "object" && errorList !== null) {
    const firstFieldErrors = Object.values(errorList)[0];
    if (Array.isArray(firstFieldErrors) && firstFieldErrors.length > 0) {
      return firstFieldErrors[0];
    }
  }

  return error?.data?.message || fallbackMessage;
};

const applyFieldErrors = (errorList, setError) => {
  if (!errorList || Array.isArray(errorList) || typeof errorList !== "object") {
    return;
  }

  Object.keys(errorList).forEach((field) => {
    const fieldErrors = errorList[field];
    if (Array.isArray(fieldErrors) && fieldErrors.length > 0) {
      setError(field, {
        type: "manual",
        message: fieldErrors[0],
      });
    }
  });
};

const schema = yup.object().shape({
  id: yup.string().nullable(),
  name: yup
    .string()
    .required("Section Header Name is required")
    .label("Section Header Name"),
});

const AddSectionHeader = ({ setOpen, getData }) => {
  const [postSectionHeader, { isLoading: isPostLoading }] =
    usePostSectionHeaderMutation();
  const [putSectionHeader, { isLoading: isPutLoading }] =
    usePutSectionHeaderMutation();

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
      name: "",
    },
  });

  const onSubmit = async (data) => {
    if (!data?.id) {
      await postSectionHeader(data)
        .unwrap()
        .then(() => {
          toast.success("Success!", {
            description: "Section Header added successfully! ",
            duration: 1500,
          });

          setOpen(false);
        })
        .catch((error) => {
          toast.error("Error!", {
            description: extractApiErrorMessage(
              error,
              "Failed to create section header",
            ),
          });

          // Set backend validation errors on fields
          applyFieldErrors(error?.data?.errors, setError);
        });
    } else {
      await putSectionHeader(data)
        .unwrap()
        .then(() => {
          toast.success("Success!", {
            description: "Section Header updated successfully! ",
            duration: 1500,
          });
          setOpen(false);
        })
        .catch((error) => {
          toast.error("Error!", {
            description: extractApiErrorMessage(
              error,
              "Failed to update section header",
            ),
          });

          // Set backend validation errors on fields
          applyFieldErrors(error?.data?.errors, setError);
        });
    }
  };

  const handleDialogClose = () => {
    setOpen(false);
  };

  useEffect(() => {
    if (getData) {
      setValue("id", getData?.id);
      setValue("name", getData?.name);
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
          {getData ? "Edit Section Header" : "Add Section Header"}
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
          <TextField
            label="Section Header Name"
            {...register("name")}
            error={!!errors.name}
            helperText={errors.name?.message}
          />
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

export default AddSectionHeader;
