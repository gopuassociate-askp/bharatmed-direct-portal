from typing import Optional
from pydantic import BaseModel


class ProcedureRate(BaseModel):
    procedure_id: str
    procedure: str
    category: str
    price: int
    price_min: int
    price_max: int
    pmjay_covered: bool


class PrivateClinic(BaseModel):
    name: str
    address: str
    phone: str
    timings: str


class Doctor(BaseModel):
    id: str
    name: str
    hospital_id: str
    hospital_name: str
    hospital_type: str
    city: str
    state: str
    specialty: str
    is_super_specialist: bool
    qualification: str
    experience_years: int
    phone: str
    opd_timings: str
    consultation_fee: int
    is_government: bool
    private_clinic: Optional[PrivateClinic] = None
    rating: float


class DoctorCount(BaseModel):
    total: int


class Hospital(BaseModel):
    id: str
    name: str
    type: str
    city: str
    state: str
    pincode: str
    address: str
    phone: str
    helpdesk: str
    emergency: str
    email: str
    website: Optional[str] = None
    rating: float
    reviews_count: int
    beds: int
    icu_beds: int
    established: int
    accreditations: list[str]
    ayushman: bool
    specialties: list[str]
    super_specialties: list[str]
    facilities: list[str]
    equipment: list[str]
    procedure_rates: list[ProcedureRate]
    transplant_authorized: bool
    doctor_count: int


class HospitalDetail(Hospital):
    doctors: list[Doctor]


class StateCities(BaseModel):
    state: str
    cities: list[str]


class ProcedureMeta(BaseModel):
    id: str
    name: str
    category: str
    specialty: str
    base_price: int


class Stats(BaseModel):
    hospitals: int
    doctors: int
    cities: int
    states: int
    government: int
    private: int


class Meta(BaseModel):
    states: list[StateCities]
    specialties: list[str]
    super_specialties: list[str]
    procedures: list[ProcedureMeta]
    facilities: list[str]
    equipment: list[str]
    stats: Stats


class RankingRow(BaseModel):
    rank: int
    hospital_id: str
    hospital_name: str
    type: str
    city: str
    state: str
    rating: float
    price: int
    price_min: int
    price_max: int
    value_score: float
    ayushman: bool
    pmjay_covered: bool
    phone: str


class RankingResponse(BaseModel):
    procedure_id: str
    procedure: str
    scope: str
    rows: list[RankingRow]
    cheapest: Optional[RankingRow] = None
    best_rated: Optional[RankingRow] = None
    best_value: Optional[RankingRow] = None


class RegionAgg(BaseModel):
    region: str
    state: str
    hospitals: int
    doctors: int
    min_price: int
    avg_price: int
    avg_rating: float
    cheapest_hospital: str
    cheapest_hospital_id: str


class PostOffice(BaseModel):
    name: str
    branch_type: str
    delivery_status: str
    district: str
    division: str
    region: str
    circle: str
    state: str
    pincode: str


class PincodeResult(BaseModel):
    pincode: str
    found: bool
    message: str
    district: Optional[str] = None
    state: Optional[str] = None
    post_offices: list[PostOffice]
    nearby_hospitals: list[Hospital]
    nearby_scope: str


class HealthRecord(BaseModel):
    id: str
    original_filename: str
    content_type: str
    size: int
    note: str = ""
    created_at: str


class MatchedHospital(BaseModel):
    hospital_id: str
    name: str
    type: str
    city: str
    state: str
    rating: float
    phone: str
    matched_specialties: list[str]
    est_cost: Optional[int] = None
    est_procedure: Optional[str] = None


class AnalyzeRequest(BaseModel):
    record_ids: list[str] = []
    history: str = ""
    state: Optional[str] = None
    city: Optional[str] = None


class Analysis(BaseModel):
    id: str
    created_at: str
    scope: str
    summary: str
    conditions: list[str]
    recommended_specialties: list[str]
    recommended_procedures: list[str]
    urgency: str
    advice: str
    matched_hospitals: list[MatchedHospital]


class ChatRequest(BaseModel):
    session_id: Optional[str] = None
    message: str
