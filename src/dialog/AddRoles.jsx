import {
  Autocomplete,
  Box,
  Button,
  Checkbox,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  IconButton,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import React, { useEffect } from "react";
import CloseIcon from "@mui/icons-material/Close";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { toast, Toaster } from "sonner";
import {
  useArchiveRolesMutation,
  usePostRolesMutation,
  usePutRolesMutation,
} from "../redux/api";
import { Controller, useForm } from "react-hook-form";

const schema = yup.object().shape({
  id: yup.string().nullable(),
  name: yup.string().required("Role Name is required").label("Role Name"),
  permissions: yup
    .array()
    .min(1, "At least one permission is required")
    .required("Permissions is required")
    .label("Permissions"),
  canAccessSurvey: yup.boolean().default(false),
});

const AddRoles = ({ setOpen, getData, setGetData, accessControl }) => {
  const [postRoles, { isLoading: isPostLoading }] = usePostRolesMutation();
  const [putRoles, { isLoading: isPutLoading }] = usePutRolesMutation();
  const isLoading = isPostLoading || isPutLoading;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    control,
    setError,
    formState: { errors, isValid },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: {
      id: null,
      name: "",
      permissions: [],
      canAccessSurvey: false,
    },
  });

  const onSubmit = (data) => {
    const formattedData = {
      id: data.id,
      name: data.name,
      access_permission: data.permissions.map((permission) => permission.name),
      is_read_only: data.canAccessSurvey,
    };
    if (!getData) {
      const addRoles = {
        name: watch("name"),
        access_permission: watch("permissions").map(
          (permission) => permission.name,
        ),
        is_read_only: watch("canAccessSurvey"),
      };

      postRoles(addRoles)
        .unwrap()
        .then(() => {
          toast.success("Success!", {
            description: "Role added successfully! ",
            duration: 1500,
          });
          setGetData(null);
          setOpen(false);
        })
        .catch((error) => {
          toast.error("Error!", {
            description: error?.data?.message || "Failed to add role.",
            duration: 1500,
          });

          // Set backend validation errors on fields
          if (error.data?.errors) {
            Object.keys(error.data.errors).forEach((field) => {
              // Map backend field name to form field name
              const formField =
                field === "access_permission" ? "permissions" : field;
              setError(formField, {
                type: "manual",
                message: error.data.errors[field][0],
              });
            });
          }
        });
    } else {
      putRoles(formattedData)
        .unwrap()
        .then(() => {
          toast.success("Success!", {
            description: "Role updated successfully! ",
            duration: 1500,
          });
          setOpen(false);
        })
        .catch((error) => {
          toast.error("Error!", {
            description: error?.data?.message || "Failed to update role.",
            duration: 1500,
          });

          // Set backend validation errors on fields
          if (error.data?.errors) {
            Object.keys(error.data.errors).forEach((field) => {
              // Map backend field name to form field name
              const formField =
                field === "access_permission" ? "permissions" : field;
              setError(formField, {
                type: "manual",
                message: error.data.errors[field][0],
              });
            });
          }
        });
    }
  };

  const handleDialogClose = () => {
    setGetData(null);
    setOpen(false);
  };

  useEffect(() => {
    if (getData) {
      setValue("id", getData.id);
      setValue("name", getData.name);
      setValue(
        "permissions",
        getData?.access_permission?.map((item) => ({
          name: item,
        })),
      );
      setValue("canAccessSurvey", getData?.is_read_only || false);
    }
  }, [getData]);

  // const filterPerrmissions = accessControl.filter((item) =>
  //   getData?.access_permission?.includes(item.value),
  // );

  return (
    <Box className="roles-dialog">
      <DialogTitle className="roles-dialog-title">
        <Typography className="dialog-title-text">
          {getData ? "Edit Role" : "Add Role"}
        </Typography>
        <IconButton onClick={handleDialogClose} className="close-icon-button">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Divider />

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent className="roles-dialog-content">
          <Box className="dialog-form">
            <TextField
              {...register("name")}
              variant="outlined"
              label="Role Name"
              helperText={errors?.name?.message}
              error={!!errors?.name?.message}
              sx={{ borderColor: "primary" }}
              fullWidth
              autoComplete="off"
            />

            <Controller
              control={control}
              name="permissions"
              render={({ field: { ref, value, onChange } }) => {
                return (
                  <Autocomplete
                    multiple
                    disableCloseOnSelect
                    ref={ref}
                    value={value}
                    options={accessControl || []}
                    renderInput={(params) => (
                      <TextField
                        label="Permissions"
                        fullWidth
                        {...params}
                        error={!!errors.permissions}
                        helperText={errors.permissions?.message}
                      />
                    )}
                    onChange={(_, value) => onChange(value)}
                    getOptionLabel={(option) => option.name}
                    isOptionEqualToValue={(option, value) =>
                      option.name === value.name
                    }
                    fullWidth
                    disableClearable
                  />
                );
              }}
            />

            <Controller
              control={control}
              name="canAccessSurvey"
              render={({ field: { value, onChange } }) => (
                <FormControlLabel
                  control={
                    <Switch
                      checked={value}
                      onChange={(e) => onChange(e.target.checked)}
                      color="primary"
                    />
                  }
                  label={
                    <Typography variant="body2">
                      {value ? "View Only" : "Can Access Survey"}
                    </Typography>
                  }
                />
              )}
            />
          </Box>
        </DialogContent>

        <DialogActions className="roles-dialog-actions">
          <Button
            onClick={handleDialogClose}
            className="cancel-button"
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            className="save-button"
            loading={isLoading}
            loadingPosition="start"
            disabled={isLoading || !isValid}
          >
            {/* {selectedRoleId ? "Update" : "Create"} */}
            {getData ? "Update" : "Create"}
          </Button>
        </DialogActions>
      </form>
    </Box>
  );
};

export default AddRoles;
