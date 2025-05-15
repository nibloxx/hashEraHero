-- Drop the existing foreign key constraint
ALTER TABLE conversations 
DROP CONSTRAINT conversations_agent_id_fkey;

-- Add the constraint back with ON DELETE SET NULL
ALTER TABLE conversations 
ADD CONSTRAINT conversations_agent_id_fkey 
FOREIGN KEY (agent_id) 
REFERENCES agents(id) 
ON DELETE SET NULL;

-- Make sure the agent_id column allows NULL values
ALTER TABLE conversations 
ALTER COLUMN agent_id DROP NOT NULL;
