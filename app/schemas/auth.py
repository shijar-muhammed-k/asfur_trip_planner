from pydantic import BaseModel

class SignupSchema(BaseModel):
    name: str
    email: str
    password: str
    phone_number: int


class SignUpResponseSchema(BaseModel):
    message: str
    token: str
    name: str


class LoginSchema(BaseModel):
    email: str
    password: str


class LoginResponseSchema(SignUpResponseSchema):
    pass