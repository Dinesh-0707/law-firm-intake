-- Fictional demonstration data (same rows as prisma/seed.ts).
INSERT INTO "ConflictRecord" ("id", "name", "role") VALUES
  ('demo-conflict-1', 'James Okafor', 'CLIENT'),
  ('demo-conflict-2', 'Priya Deshmukh', 'CLIENT'),
  ('demo-conflict-3', 'Northgate Freight Ltd', 'CLIENT'),
  ('demo-conflict-4', 'Riverside Property Group', 'ADVERSE_PARTY'),
  ('demo-conflict-5', 'Coastal Insurance plc', 'ADVERSE_PARTY'),
  ('demo-conflict-6', 'XyzCorp Holdings', 'RELATED_PARTY');

INSERT INTO "ClauseLibrary" ("id", "docType", "title", "body", "sortOrder") VALUES
  ('demo-clause-1', 'nda', 'Definitions', '"Confidential Information" means any information disclosed by either party, whether orally, in writing, or by any other means, that is designated as confidential or that reasonably should be understood to be confidential given the nature of the information and the circumstances of disclosure.', 1),
  ('demo-clause-2', 'nda', 'Governing Law', 'This Agreement is governed by the laws of England and Wales, and the parties submit to the exclusive jurisdiction of its courts.', 2),
  ('demo-clause-3', 'nda', 'Term', 'The obligations under this Agreement shall survive for a period of 2 years from the Effective Date, unless otherwise agreed in writing by both parties.', 3),
  ('demo-clause-4', 'nda', 'Confidentiality Scope', 'Each party agrees to use Confidential Information solely for the purpose of evaluating the proposed business relationship, and not to disclose it to any third party without the prior written consent of the disclosing party.', 4);
