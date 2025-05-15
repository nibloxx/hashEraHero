-- Drop the existing foreign key constraint
ALTER TABLE conversations 
DROP CONSTRAINT conversations_agent_id_fkey;

-- Add the constraint back with ON DELETE CASCADE
ALTER TABLE conversations 
ADD CONSTRAINT conversations_agent_id_fkey 
FOREIGN KEY (agent_id) 
REFERENCES agents(id) 
ON DELETE CASCADE;
