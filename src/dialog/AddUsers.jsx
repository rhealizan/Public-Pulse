import React, { useEffect } from "react";
import "../styles/userspage.css";
import {
  Autocomplete,
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { Controller, useForm } from "react-hook-form";
import {
  useLazyGetChargingQuery,
  useLazyGetRoleQuery,
  usePostUsersMutation,
  usePutUsersMutation,
} from "../redux/api";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { toast } from "sonner";

const schema = yup.object().shape({
  id: yup.string().nullable(),
  id_prefix: yup
    .string()
    .trim()
    .required("ID prefix is required")
    .label("ID Prefix"),
  id_number: yup
    .string()
    .trim()
    .required("ID number is required")
    .matches(/^\d+$/, "ID number must contain numbers only")
    .label("ID Number"),
  firstname: yup
    .string()
    .required("First name is required")
    .label("First Name"),
  middlename: yup.string().nullable().label("Middle Name"),
  lastname: yup.string().required("Last name is required").label("Last Name"),
  suffix: yup.string().nullable().label("Suffix"),
  username: yup.string().required("Username is required").label("Username"),
  role_id: yup.object().required("Role is required").label("Role"),
  charging_id: yup.object().required("Charging is required").label("Charging"),
});

const normalizeSelectValue = (value, options = []) => {
  if (!value) return null;

  const valueId = typeof value === "object" ? value?.id : value;
  if (valueId == null) return null;

  const matchedOption = options.find(
    (option) => String(option?.id) === String(valueId),
  );

  return matchedOption || (typeof value === "object" ? value : null);
};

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

const applyFieldErrors = (error, setError) => {
  const errorList = error?.data?.errors;

  if (!errorList) return;

  if (Array.isArray(errorList)) {
    const detail = errorList[0]?.detail;
    if (detail && /id\s*number/i.test(detail)) {
      setError("id_number", {
        type: "manual",
        message: detail,
      });
    }
    return;
  }

  if (typeof errorList === "object") {
    Object.keys(errorList).forEach((field) => {
      const fieldErrors = errorList[field];
      if (Array.isArray(fieldErrors) && fieldErrors.length > 0) {
        setError(field, {
          type: "manual",
          message: fieldErrors[0],
        });
      }
    });
  }
};

const AddUsers = ({ setOpen, getData }) => {
  const [postUser, { isLoading: isPostLoading }] = usePostUsersMutation();
  const [putUser, { isLoading: isPutLoading }] = usePutUsersMutation();
  const isLoading = isPostLoading || isPutLoading;

  const [
    getRoles,
    { data: roleData, isSuccess: roleIsSuccess, isLoading: roleIsLoading },
  ] = useLazyGetRoleQuery();

  const [
    getCharging,
    {
      data: chargingData,
      isSuccess: chargingIsSuccess,
      isLoading: chargingIsLoading,
    },
  ] = useLazyGetChargingQuery();

  const roleOptions = extractOptions(roleData);
  const chargingOptions = extractOptions(chargingData);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    setError,
    formState: { errors, isValid },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: {
      id: null,
      id_prefix: "",
      id_number: "",
      firstname: "",
      middlename: "",
      lastname: "",
      suffix: "",
      username: "",
      role_id: null,
      charging_id: null,
    },
  });

  const onSubmit = async (data) => {
    const formattedData = {
      ...data,
      id_prefix: data.id_prefix?.trim(),
      id_number: data.id_number?.trim(),
      middlename: data.middlename || null,
      suffix: data.suffix || null,
      charging_id: data.charging_id?.id || null,
      role_id: data.role_id?.id || null,
    };

    if (!getData) {
      await postUser(formattedData)
        .unwrap()
        .then(() => {
          toast.success("Success!", {
            description: "User added successfully! ",
            duration: 1500,
          });
          setOpen(false);
        })
        .catch((error) => {
          toast.error("Error!", {
            description: extractApiErrorMessage(error, "Failed to create user"),
          });

          applyFieldErrors(error, setError);
        });
    } else {
      await putUser(formattedData)
        .unwrap()
        .then(() => {
          toast.success("Success!", {
            description: "User updated successfully! ",
            duration: 1500,
          });
          setOpen(false);
        })
        .catch((error) => {
          toast.error("Error!", {
            description: extractApiErrorMessage(error, "Failed to update user"),
          });

          applyFieldErrors(error, setError);
        });
    }
  };

  const handleDialogClose = () => {
    setOpen(false);
  };

  useEffect(() => {
    getRoles({
      status: "active",
      pagination: "none",
    });

    getCharging({
      page: 1,
      per_page: 1000,
      status: "active",
    });
  }, [getRoles, getCharging]);

  useEffect(() => {
    if (getData) {
      setValue("id", getData?.id);
      setValue("id_prefix", getData?.id_prefix || "");
      setValue("id_number", getData?.id_number || "");
      setValue("firstname", getData?.firstname || "");
      setValue("middlename", getData?.middlename || "");
      setValue("lastname", getData?.lastname || "");
      setValue("suffix", getData?.suffix || "");
      setValue("username", getData?.username || "");
      setValue("role_id", normalizeSelectValue(getData?.role_id, roleOptions));
      setValue(
        "charging_id",
        normalizeSelectValue(getData?.charging_id, chargingOptions),
      );
    }
  }, [getData, setValue, roleOptions, chargingOptions]);

  return (
    <Box
      className="users-dialog-container"
      component="form"
      onSubmit={handleSubmit(onSubmit)}
    >
      <DialogTitle className="users-dialog-title">
        <Typography className="users-dialog-title-text">
          {getData ? "Edit User" : "Add User"}
        </Typography>
        <IconButton onClick={handleDialogClose} className="close-icon">
          <CloseIcon className="close-icon" />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent className="users-dialog-content">
        <Box className="users-form-grid">
          <Box className="users-form-field">
            <TextField
              label="ID Prefix"
              fullWidth
              {...register("id_prefix")}
              error={!!errors.id_prefix}
              helperText={errors.id_prefix?.message}
            />
          </Box>

          <Box className="users-form-field">
            <TextField
              label="ID Number"
              fullWidth
              {...register("id_number")}
              inputProps={{ inputMode: "numeric", pattern: "[0-9]*" }}
              error={!!errors.id_number}
              helperText={errors.id_number?.message}
            />
          </Box>

          <Box className="users-form-field">
            <TextField
              label="First Name"
              fullWidth
              {...register("firstname")}
              error={!!errors.firstname}
              helperText={errors.firstname?.message}
            />
          </Box>

          <Box className="users-form-field">
            <TextField
              label="Middle Name (Optional)"
              fullWidth
              {...register("middlename")}
              error={!!errors.middlename}
              helperText={errors.middlename?.message}
            />
          </Box>

          <Box className="users-form-field">
            <TextField
              label="Last Name"
              fullWidth
              {...register("lastname")}
              error={!!errors.lastname}
              helperText={errors.lastname?.message}
            />
          </Box>

          <Box className="users-form-field">
            <TextField
              label="Suffix (Optional)"
              fullWidth
              {...register("suffix")}
              error={!!errors.suffix}
              helperText={errors.suffix?.message}
            />
          </Box>

          <Box className="users-form-field">
            <TextField
              label="Username"
              fullWidth
              {...register("username")}
              error={!!errors.username}
              helperText={errors.username?.message}
            />
          </Box>

          <Box className="users-form-field">
            <FormControl fullWidth>
              <Controller
                control={control}
                name="role_id"
                render={({ field: { ref, value, onChange } }) => {
                  return (
                    <Autocomplete
                      ref={ref}
                      value={value}
                      options={roleOptions}
                      loading={roleIsLoading}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Role"
                          error={!!errors.role_id}
                          helperText={errors.role_id?.message}
                        />
                      )}
                      onOpen={() => {
                        if (!roleIsSuccess)
                          getRoles({
                            status: "active",
                            pagination: "none",
                          });
                      }}
                      onChange={(_, newValue) => onChange(newValue)}
                      getOptionLabel={(option) => option.name || ""}
                      isOptionEqualToValue={(option, optionValue) =>
                        option.id === optionValue.id
                      }
                      fullWidth
                    />
                  );
                }}
              />
            </FormControl>
          </Box>

          <Box className="users-form-field">
            <FormControl fullWidth>
              <Controller
                control={control}
                name="charging_id"
                render={({ field: { ref, value, onChange } }) => {
                  return (
                    <Autocomplete
                      ref={ref}
                      value={value}
                      options={chargingOptions}
                      loading={chargingIsLoading}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Charging"
                          error={!!errors.charging_id}
                          helperText={errors.charging_id?.message}
                        />
                      )}
                      onOpen={() => {
                        if (!chargingIsSuccess)
                          getCharging({
                            page: 1,
                            per_page: 1000,
                            status: "active",
                          });
                      }}
                      onChange={(_, newValue) => onChange(newValue)}
                      getOptionLabel={(option) => option.name || ""}
                      isOptionEqualToValue={(option, optionValue) =>
                        option.id === optionValue.id
                      }
                      fullWidth
                    />
                  );
                }}
              />
            </FormControl>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions className="users-dialog-actions">
        <Button
          className="cancel-button"
          onClick={handleDialogClose}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          type="submit"
          className="users-save-button"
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

export default AddUsers;
