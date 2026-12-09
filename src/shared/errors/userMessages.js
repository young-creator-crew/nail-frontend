export const USER_ERROR_MESSAGES = {
  generic: "Não foi possível concluir a operação no momento. Tente novamente em instantes.",
  connection: "Não foi possível conectar ao serviço no momento. Verifique sua internet e tente novamente.",
  timeout: "A operação demorou mais do que o esperado. Tente novamente em instantes.",
  loadFailed: "Não foi possível carregar as informações no momento. Tente novamente em instantes.",
  invalidData: "Revise as informações preenchidas e tente novamente.",
  fieldRequired: "Preencha este campo para continuar.",
  loginFieldsRequired: "Informe seu e-mail e sua senha para entrar.",
  invalidCredentials: "E-mail ou senha incorretos. Verifique seus dados e tente novamente.",
  invalidEmail: "Informe um e-mail válido para continuar.",
  sessionExpired: "Sua sessão expirou. Entre novamente para continuar.",
  sessionChanged: "Sua conta foi alterada em outra aba. Entre novamente para continuar.",
  loginRequired: "Entre na sua conta para continuar.",
  unauthorized: "Você não tem permissão para realizar esta ação.",
  notFound: "O item solicitado não foi encontrado ou não está mais disponível.",
  conflict: "Não foi possível concluir a operação com os dados informados. Revise suas informações e tente novamente.",
  slotUnavailable: "Este horário não está mais disponível. Escolha outra opção.",
  appointmentNotChangeable: "Este agendamento não pode ser alterado no momento.",
  appointmentNotStarted: "Este atendimento ainda não começou. Só é possível concluir ou registrar ausência após o horário agendado.",
  invalidScheduleWindow: "Escolha uma data futura de segunda a sábado e um horário disponível.",
  invalidPhone: "Informe um telefone válido com código do país e DDD (ex.: +55 (11) 99999-9999).",
  phoneRequired: "Informe um telefone válido para continuar.",
  invalidPassword: "A senha deve ter pelo menos 8 caracteres.",
  invalidImage: "Escolha uma imagem nos formatos JPEG, PNG ou WebP de até 5 MB.",
  imagePreviewFailed: "Não foi possível abrir a imagem selecionada. Tente outro arquivo.",
  imageUploadFailed: "Não foi possível salvar a imagem no momento. Tente novamente.",
  invalidPrice: "Informe um valor válido com até duas casas decimais.",
  invalidDuration: "Informe uma duração válida em minutos (entre 1 e 1440).",
  invalidPeriod: "Escolha um período válido para consultar os dados.",
  actionUnavailable: "Esta ação não está disponível no momento.",
}

const BACKEND_MESSAGE_MAP = {
  "Invalid email or password.": USER_ERROR_MESSAGES.invalidCredentials,
  "Active user not found.": USER_ERROR_MESSAGES.sessionExpired,
  "Administrator role is required.": USER_ERROR_MESSAGES.unauthorized,
  "The requested user does not match X-User-Id.": USER_ERROR_MESSAGES.unauthorized,
  "Provide X-User-Id or userId to list appointments.": USER_ERROR_MESSAGES.loginRequired,
  "Provide X-User-Id or userId to create an appointment.": USER_ERROR_MESSAGES.loginRequired,
  "Validation failed.": USER_ERROR_MESSAGES.invalidData,
  "Invalid or missing request data.": USER_ERROR_MESSAGES.invalidData,
  "Name and email cannot be blank.": USER_ERROR_MESSAGES.invalidData,
  "Invalid phone number. Use international E.164 format (+ followed by 8 to 15 digits).": USER_ERROR_MESSAGES.invalidPhone,
  "Phone number is required.": USER_ERROR_MESSAGES.phoneRequired,
  "Phone number cannot be blank.": USER_ERROR_MESSAGES.phoneRequired,
  "Email is already registered.": USER_ERROR_MESSAGES.conflict,
  "Phone is already registered.": USER_ERROR_MESSAGES.conflict,
  "The submitted data conflicts with an existing record.": USER_ERROR_MESSAGES.conflict,
  "Bookings are available Monday through Saturday at 08:00, 11:00, 14:00 or 17:00.": USER_ERROR_MESSAGES.invalidScheduleWindow,
  "The appointment must be scheduled in the future.": USER_ERROR_MESSAGES.invalidScheduleWindow,
  "This time overlaps an existing appointment.": USER_ERROR_MESSAGES.slotUnavailable,
  "Only an open future appointment can be changed.": USER_ERROR_MESSAGES.appointmentNotChangeable,
  "The appointment has not started yet.": USER_ERROR_MESSAGES.appointmentNotStarted,
  "A closed appointment cannot change status.": USER_ERROR_MESSAGES.appointmentNotChangeable,
  "An existing revenue cannot be changed.": USER_ERROR_MESSAGES.appointmentNotChangeable,
  "Final value is required to complete an appointment.": USER_ERROR_MESSAGES.invalidPrice,
  "Final value is only accepted when completing an appointment.": USER_ERROR_MESSAGES.invalidData,
  "Upload a JPEG, PNG or WebP image.": USER_ERROR_MESSAGES.invalidImage,
  "The uploaded file does not match its declared image type.": USER_ERROR_MESSAGES.invalidImage,
  "Unable to read the uploaded image.": USER_ERROR_MESSAGES.invalidImage,
  "The uploaded file exceeds the size limit.": USER_ERROR_MESSAGES.invalidImage,
  "Unable to store service image in OCI Object Storage.": USER_ERROR_MESSAGES.imageUploadFailed,
  "Dashboard dates must define a valid period of at most 366 days.": USER_ERROR_MESSAGES.invalidPeriod,
  "Service not found.": USER_ERROR_MESSAGES.notFound,
  "Active service not found.": USER_ERROR_MESSAGES.notFound,
  "Service photo not found.": USER_ERROR_MESSAGES.notFound,
  "Service option not found.": USER_ERROR_MESSAGES.notFound,
  "Appointment not found.": USER_ERROR_MESSAGES.notFound,
}

export function createUserError(message = USER_ERROR_MESSAGES.generic, options = {}) {
  const error = new Error(message)
  error.isUserFacing = true
  if (options.cause !== undefined) error.cause = options.cause
  if (options.status !== undefined) error.status = options.status
  return error
}

export function resolveHttpErrorMessage(error) {
  const status = error?.response?.status
  const rawMessage = error?.response?.data?.message

  if (typeof rawMessage === "string" && BACKEND_MESSAGE_MAP[rawMessage]) {
    return BACKEND_MESSAGE_MAP[rawMessage]
  }

  if (error?.code === "ECONNABORTED") {
    return USER_ERROR_MESSAGES.timeout
  }

  if (!error?.response) {
    return USER_ERROR_MESSAGES.connection
  }

  if (status === 400 || status === 422) return USER_ERROR_MESSAGES.invalidData
  if (status === 401) return USER_ERROR_MESSAGES.sessionExpired
  if (status === 403) return USER_ERROR_MESSAGES.unauthorized
  if (status === 404) return USER_ERROR_MESSAGES.notFound
  if (status === 409) return USER_ERROR_MESSAGES.conflict
  if (status === 413) return USER_ERROR_MESSAGES.invalidImage

  return USER_ERROR_MESSAGES.generic
}

export function getUserErrorMessage(error, fallback = USER_ERROR_MESSAGES.generic) {
  if (error?.isUserFacing && typeof error.message === "string" && error.message.trim()) {
    return error.message
  }
  return fallback
}

export function getFieldValidationMessage(field, customMessage) {
  if (customMessage) return customMessage
  const { validity, type, name } = field
  if (validity.valueMissing) return USER_ERROR_MESSAGES.fieldRequired
  if (type === "email" && validity.typeMismatch) return USER_ERROR_MESSAGES.invalidEmail
  if (type === "tel" && validity.patternMismatch) return USER_ERROR_MESSAGES.invalidPhone
  if (validity.tooShort && (type === "password" || name === "password")) {
    return USER_ERROR_MESSAGES.invalidPassword
  }
  return USER_ERROR_MESSAGES.invalidData
}

export function applyFieldValidationMessage(event, customMessage) {
  const field = event.target
  field.setCustomValidity("")
  if (!field.validity.valid) {
    field.setCustomValidity(getFieldValidationMessage(field, customMessage))
  }
}

export function syncFieldValidationMessage(field, customMessage) {
  if (!field) return
  field.setCustomValidity("")
  if (!field.validity.valid) {
    field.setCustomValidity(getFieldValidationMessage(field, customMessage))
  }
}
