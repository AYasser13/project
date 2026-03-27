export {
  SignupRequest,
  LoginRequest,
  AuthUser,
  AuthResponse,
  AuthError,
} from "./contracts/auth";

export type {
  SignupRequest as SignupRequestType,
  LoginRequest as LoginRequestType,
  AuthUser as AuthUserType,
  AuthResponse as AuthResponseType,
  AuthError as AuthErrorType,
} from "./contracts/auth";

export {
  PoseMeasurements,
  SkinTone,
  BodyShapeClass,
  MeasurementsPayload,
  ProfileMeResponse,
} from "./contracts/profile";

export type {
  PoseMeasurements as PoseMeasurementsType,
  SkinTone as SkinToneType,
  BodyShapeClass as BodyShapeClassType,
  MeasurementsPayload as MeasurementsPayloadType,
  ProfileMeResponse as ProfileMeResponseType,
} from "./contracts/profile";

export {
  CreateStoreRequest,
  DomainsRequest,
  IntegrationSettingsRequest,
  StoreDomainResponse,
  IntegrationSettingsResponse,
  StoreResponse,
} from "./contracts/store";

export type {
  CreateStoreRequest as CreateStoreRequestType,
  DomainsRequest as DomainsRequestType,
  IntegrationSettingsRequest as IntegrationSettingsRequestType,
  StoreDomainResponse as StoreDomainResponseType,
  IntegrationSettingsResponse as IntegrationSettingsResponseType,
  StoreResponse as StoreResponseType,
} from "./contracts/store";

export {
  RawProductPayload,
  FitKeyword,
  MaterialTag,
  ProductFeatures,
  ScoreResponse,
} from "./contracts/score";

export type {
  RawProductPayload as RawProductPayloadType,
  FitKeyword as FitKeywordType,
  MaterialTag as MaterialTagType,
  ProductFeatures as ProductFeaturesType,
  ScoreResponse as ScoreResponseType,
} from "./contracts/score";
