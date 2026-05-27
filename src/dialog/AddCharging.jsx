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
import { usePostChargingMutation, usePutChargingMutation } from "../redux/api";
import { get, useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { toast } from "sonner";

const schema = yup.object().shape({
  id: yup.string().nullable(),
  name: yup
    .string()
    .required("Charging Name is required")
    .label("Charging Name"),
  code: yup.string().required("Code is required").label("Code"),
});

const AddCharging = ({ setOpen, getData }) => {
  const [postCharging, { isLoading: isPostLoading }] =
    usePostChargingMutation();
  const [putCharging, { isLoading: isPutLoading }] = usePutChargingMutation();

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
      code: "",
    },
  });

  const onSubmit = async (data) => {
    if (!data?.id) {
      await postCharging(data)
        .unwrap()
        .then(() => {
          toast.success("Success!", {
            description: "Charging added successfully! ",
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
      await putCharging(data)
        .unwrap()
        .then(() => {
          toast.success("Success!", {
            description: "Charging updated successfully! ",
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
      setValue("name", getData?.name);
      setValue("code", getData?.code);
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
          {getData ? "Edit Charging" : "Add Charging"}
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
            label="Code"
            error={errors.code ? true : false}
            helperText={errors.code ? errors.code.message : ""}
            {...register("code")}
          />

          <TextField
            label="Charging Name"
            error={errors.name ? true : false}
            helperText={errors.name ? errors.name.message : ""}
            {...register("name")}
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

export default AddCharging;
