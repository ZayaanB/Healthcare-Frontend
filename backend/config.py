from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    stt_api_key: str = ""
    stt_url: str = ""
    tts_api_key: str = ""
    tts_url: str = ""
    ibm_watsonx_api_key: str = ""
    ibm_watsonx_url: str = ""
    ibm_watsonx_project_id: str = ""
    ibm_watsonx_model_id: str = "ibm/granite-13b-instruct-v2"
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()