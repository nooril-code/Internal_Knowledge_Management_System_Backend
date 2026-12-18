
const ROLES = Object.freeze([
    "USER",
    "CONTRIBUTOR",
    "REVIEWER",
    "ADMIN"
]);

const AUDIT_ENTITY_TYPES = Object.freeze([
    "USER",
    "AUTH",
    "ARTICLE",
    "REQUEST",
    "WORKFLOW"
]);

module.exports = {
    ROLES,
    AUDIT_ENTITY_TYPES
};
