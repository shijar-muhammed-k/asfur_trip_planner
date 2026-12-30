from typing import Literal
from pydantic import BaseModel

class SignupSchema(BaseModel):
    name: str
    email: str
    password: str
    phone_number: int
    role: Literal["customer", "provider"]


class SignUpResponseSchema(BaseModel):
    message: str
    token: str
    name: str
    role: Literal["customer", "provider"]


class LoginSchema(BaseModel):
    email: str
    password: str


class LoginResponseSchema(SignUpResponseSchema):
    pass